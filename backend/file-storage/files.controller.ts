import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from "@nestjs/common"
import { ApiQuery, ApiTags } from "@nestjs/swagger"
import { z } from "zod"

import { RequirePermission, Tenant } from "../authorization/authorization"
import type { TenantScope } from "../database/tenant"
import { ApiZodBody, ApiZodResponse, ZodValidationPipe } from "../http/zod"

import { VARIANT_WIDTHS } from "./jobs"
import { FILE_STATUSES } from "./schema"
import { StorageService } from "./storage.service"

const CreateUpload = z.object({ filename: z.string().min(1).max(255), contentType: z.string().min(3), size: z.number().int().positive() })

const Upload = z.object({
  fileId: z.string().uuid(),
  uploadUrl: z.string().url(),
  method: z.literal("PUT"),
  headers: z.record(z.string(), z.string()),
  expiresIn: z.number().int(),
})
const FileInfo = z.object({
  id: z.string().uuid(),
  filename: z.string(),
  contentType: z.string(),
  sizeBytes: z.number().int(),
  status: z.enum(FILE_STATUSES),
  variants: z.array(z.string()),
})
const Download = z.object({ url: z.string().url(), expiresIn: z.number().int() })

@ApiTags("files")
@Controller("files")
export class FilesController {
  constructor(private readonly storage: StorageService) {}

  @Post("uploads")
  @RequirePermission("file:create")
  @ApiZodBody(CreateUpload)
  @ApiZodResponse(201, Upload)
  createUpload(@Tenant() scope: TenantScope, @Body(new ZodValidationPipe(CreateUpload)) body: z.infer<typeof CreateUpload>) {
    return this.storage.createUpload(scope, body)
  }

  @Post(":id/complete")
  @RequirePermission("file:create")
  @ApiZodResponse(201, z.object({ fileId: z.string().uuid(), status: z.literal("scanning") }))
  complete(@Tenant() scope: TenantScope, @Param("id", ParseUUIDPipe) id: string) {
    return this.storage.completeUpload(scope, id)
  }

  @Get(":id")
  @RequirePermission("file:read")
  @ApiZodResponse(200, FileInfo)
  get(@Tenant() scope: TenantScope, @Param("id", ParseUUIDPipe) id: string) {
    return this.storage.get(scope, id)
  }

  @Get(":id/download")
  @RequirePermission("file:read")
  @ApiQuery({ name: "variant", required: false, enum: VARIANT_WIDTHS.map(String), description: "Image width; omit for the original" })
  @ApiZodResponse(200, Download)
  download(@Tenant() scope: TenantScope, @Param("id", ParseUUIDPipe) id: string, @Query("variant") variant?: string) {
    return this.storage.downloadUrl(scope, id, variant)
  }
}
