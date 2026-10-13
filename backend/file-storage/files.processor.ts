import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { Processor } from "@nestjs/bullmq"
import { Inject } from "@nestjs/common"
import type { Job } from "bullmq"
import { eq } from "drizzle-orm"
import sharp from "sharp"

import { DB_ADMIN, type Database } from "../database/database.module"
import { DeadLetteringProcessor } from "../jobs/dead-letter.processor"
import { JobsService } from "../jobs/jobs.service"

import { imageVariantsJob, VARIANT_WIDTHS } from "./jobs"
import { IMAGE_TYPES } from "./keys"
import { FILE_SCANNER, type FileScanner } from "./scanner"
import { file } from "./schema"
import { StorageService } from "./storage.service"

/** System worker (owner connection): files are looked up by id from a job the API created. */
@Processor("files")
export class FilesProcessor extends DeadLetteringProcessor {
  constructor(
    @Inject(DB_ADMIN) private readonly db: Database,
    private readonly storage: StorageService,
    @Inject(FILE_SCANNER) private readonly scanner: FileScanner,
    protected readonly jobs: JobsService,
  ) {
    super()
  }

  async process(job: Job<{ fileId: string }>) {
    const [row] = await this.db.select().from(file).where(eq(file.id, job.data.fileId)).limit(1)
    if (!row) return { skipped: "missing" }
    const body = await this.read(row.key)
    if (job.name === "files.scan") {
      const result = await this.scanner.scan({ key: row.key, contentType: row.contentType, body })
      await this.db.update(file).set({ status: result.clean ? "clean" : "infected" }).where(eq(file.id, row.id))
      if (result.clean && IMAGE_TYPES.has(row.contentType)) await this.jobs.enqueue(imageVariantsJob, { fileId: row.id }, { jobId: `variants-${row.id}` })
      return result
    }
    if (job.name === "files.variants") {
      const variants: Record<string, string> = {}
      for (const width of VARIANT_WIDTHS) {
        const out = await sharp(body).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
        const key = `${row.key}.w${width}.webp`
        await this.storage.s3.send(new PutObjectCommand({ Bucket: this.storage.options.bucket, Key: key, Body: out, ContentType: "image/webp" }))
        variants[String(width)] = key
      }
      await this.db.update(file).set({ variants }).where(eq(file.id, row.id))
      return { variants: Object.keys(variants) }
    }
    throw new Error(`unknown job ${job.name}`)
  }

  private async read(key: string): Promise<Uint8Array> {
    const res = await this.storage.s3.send(new GetObjectCommand({ Bucket: this.storage.options.bucket, Key: key }))
    return res.Body!.transformToByteArray()
  }
}
