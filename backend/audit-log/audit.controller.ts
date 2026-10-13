import { Controller, Get, Query } from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { z } from "zod"

import { RequirePermission, Tenant } from "../authorization/authorization"
import type { TenantScope } from "../database/tenant"
import { ApiZodQuery, ApiZodResponse, ZodValidationPipe } from "../http/zod"

import { AuditService } from "./audit.service"

const ListQuery = z.object({
  beforeSeq: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  targetType: z.string().optional(),
  targetId: z.string().optional(),
})

const AuditEvent = z.object({
  id: z.string().uuid(),
  tenantId: z.string(),
  seq: z.number().int(),
  actorId: z.string().nullable(),
  action: z.string(),
  targetType: z.string(),
  targetId: z.string().nullable(),
  data: z.record(z.string(), z.unknown()),
  createdAt: z.string(),
  prevHash: z.string(),
  hash: z.string(),
})
const Verification = z.object({ ok: z.boolean(), events: z.number().int(), brokenAtSeq: z.number().int().optional() })

@ApiTags("audit")
@Controller("audit")
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  @RequirePermission("audit:read")
  @ApiZodQuery(ListQuery)
  @ApiZodResponse(200, z.array(AuditEvent))
  list(@Tenant() scope: TenantScope, @Query(new ZodValidationPipe(ListQuery)) q: z.infer<typeof ListQuery>) {
    return this.audit.list(scope, q)
  }

  @Get("verify")
  @RequirePermission("audit:read")
  @ApiZodResponse(200, Verification)
  verify(@Tenant() scope: TenantScope) {
    return this.audit.verify(scope)
  }
}
