import { CreateBucketCommand, GetObjectCommand, HeadBucketCommand, HeadObjectCommand, PutBucketCorsCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { BadRequestException, Inject, Injectable, NotFoundException, type OnModuleInit } from "@nestjs/common"
import { and, eq } from "drizzle-orm"

import { DB, type Database } from "../database/database.module"
import { type TenantScope, withTenant } from "../database/tenant"
import { JobsService } from "../jobs/jobs.service"

import { scanFileJob } from "./jobs"
import { checkUpload, objectKey } from "./keys"
import { file } from "./schema"

export interface StorageOptions {
  endpoint?: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  bucket: string
  /** S3-compatible servers (RustFS, MinIO, SeaweedFS) need path-style URLs. */
  forcePathStyle?: boolean
  /** Create the bucket on startup (local development only). */
  ensureBucket?: boolean
  /** Browser origins allowed to PUT/GET presigned URLs. Applied with ensureBucket; production buckets get CORS from IaC. */
  corsOrigins?: string[]
}

export const STORAGE_OPTIONS = Symbol("STORAGE_OPTIONS")
const UPLOAD_TTL = 10 * 60
const DOWNLOAD_TTL = 5 * 60

@Injectable()
export class StorageService implements OnModuleInit {
  readonly s3: S3Client

  constructor(
    @Inject(STORAGE_OPTIONS) readonly options: StorageOptions,
    @Inject(DB) private readonly db: Database,
    private readonly jobs: JobsService,
  ) {
    this.s3 = new S3Client({
      endpoint: options.endpoint,
      region: options.region,
      forcePathStyle: options.forcePathStyle ?? Boolean(options.endpoint),
      credentials: { accessKeyId: options.accessKeyId, secretAccessKey: options.secretAccessKey },
    })
  }

  async onModuleInit() {
    if (!this.options.ensureBucket) return
    try {
      await this.s3.send(new HeadBucketCommand({ Bucket: this.options.bucket }))
    } catch {
      await this.s3.send(new CreateBucketCommand({ Bucket: this.options.bucket }))
    }
    // Browsers upload straight to storage, so the bucket must allow the web origin(s).
    if (this.options.corsOrigins?.length) {
      await this.s3.send(
        new PutBucketCorsCommand({
          Bucket: this.options.bucket,
          CORSConfiguration: {
            CORSRules: [{ AllowedOrigins: this.options.corsOrigins, AllowedMethods: ["PUT", "GET", "HEAD"], AllowedHeaders: ["*"], ExposeHeaders: ["ETag"], MaxAgeSeconds: 600 }],
          },
        }),
      )
    }
  }

  /** Records a pending file and returns a short-lived PUT URL bound to the declared type and size. */
  async createUpload(scope: TenantScope, input: { filename: string; contentType: string; size: number }) {
    const problem = checkUpload(input.contentType, input.size)
    if (problem) throw new BadRequestException(problem)
    const key = objectKey(scope.tenantId, input.filename)
    const [row] = await withTenant(this.db, scope, (tx) =>
      tx
        .insert(file)
        .values({ tenantId: scope.tenantId, key, filename: input.filename, contentType: input.contentType, sizeBytes: input.size, createdBy: scope.userId })
        .returning({ id: file.id }),
    )
    const url = await getSignedUrl(
      this.s3,
      new PutObjectCommand({ Bucket: this.options.bucket, Key: key, ContentType: input.contentType, ContentLength: input.size }),
      { expiresIn: UPLOAD_TTL, signableHeaders: new Set(["content-type", "content-length"]) },
    )
    return { fileId: row!.id, uploadUrl: url, method: "PUT" as const, headers: { "content-type": input.contentType }, expiresIn: UPLOAD_TTL }
  }

  /** After the client's PUT: verify what actually landed, then scan asynchronously. */
  async completeUpload(scope: TenantScope, fileId: string) {
    return withTenant(this.db, scope, async (tx) => {
      const [row] = await tx.select().from(file).where(and(eq(file.id, fileId), eq(file.status, "pending"))).limit(1)
      if (!row) throw new NotFoundException("No pending upload with this id")
      const head = await this.s3.send(new HeadObjectCommand({ Bucket: this.options.bucket, Key: row.key })).catch(() => null)
      if (!head) throw new BadRequestException("Object was not uploaded")
      if (head.ContentLength !== row.sizeBytes || head.ContentType !== row.contentType) {
        await tx.update(file).set({ status: "failed" }).where(eq(file.id, fileId))
        throw new BadRequestException("Uploaded object does not match the declared size or type")
      }
      await tx.update(file).set({ status: "scanning" }).where(eq(file.id, fileId))
      await this.jobs.enqueue(scanFileJob, { fileId }, { jobId: `scan-${fileId}` })
      return { fileId, status: "scanning" as const }
    })
  }

  /** Presigned GET, only for files that passed scanning. */
  async downloadUrl(scope: TenantScope, fileId: string, variant?: string) {
    const [row] = await withTenant(this.db, scope, (tx) => tx.select().from(file).where(eq(file.id, fileId)).limit(1))
    if (!row) throw new NotFoundException("File not found")
    if (row.status !== "clean") throw new BadRequestException(`File is ${row.status}`)
    const key = variant ? row.variants[variant] : row.key
    if (!key) throw new NotFoundException(`No ${variant} variant`)
    const url = await getSignedUrl(
      this.s3,
      new GetObjectCommand({ Bucket: this.options.bucket, Key: key, ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(row.filename)}` }),
      { expiresIn: DOWNLOAD_TTL },
    )
    return { url, expiresIn: DOWNLOAD_TTL }
  }

  async get(scope: TenantScope, fileId: string) {
    const [row] = await withTenant(this.db, scope, (tx) => tx.select().from(file).where(eq(file.id, fileId)).limit(1))
    if (!row) throw new NotFoundException("File not found")
    return { id: row.id, filename: row.filename, contentType: row.contentType, sizeBytes: row.sizeBytes, status: row.status, variants: Object.keys(row.variants) }
  }
}
