import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put, Query } from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { z } from "zod"

import { RequirePermission, Tenant } from "../authorization/authorization"
import type { TenantScope } from "../database/tenant"
import { ApiZodBody, ApiZodQuery, ApiZodResponse, ZodValidationPipe } from "../http/zod"

import { NotificationsService } from "./notifications.service"
import { CHANNELS } from "./schema"
import { listWorkflows } from "./workflows"

const InboxQuery = z.object({
  before: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  unreadOnly: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
})
const Preference = z.object({ workflow: z.string().min(1), channel: z.enum(CHANNELS), enabled: z.boolean() })

const InboxItem = z.object({
  id: z.string().uuid(),
  workflow: z.string(),
  title: z.string(),
  body: z.string(),
  actionUrl: z.string().nullable(),
  readAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
})
const Inbox = z.object({ items: z.array(InboxItem), unread: z.number().int(), nextCursor: z.string().uuid().nullable() })
const Updated = z.object({ updated: z.number().int() })
const WorkflowInfo = z.object({ key: z.string(), name: z.string(), channels: z.array(z.enum(CHANNELS)) })

const me = (scope: TenantScope) => ({ ...scope, userId: scope.userId! })

@ApiTags("notifications")
@Controller("notifications")
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  @RequirePermission("notification:read")
  @ApiZodQuery(InboxQuery)
  @ApiZodResponse(200, Inbox)
  inbox(@Tenant() scope: TenantScope, @Query(new ZodValidationPipe(InboxQuery)) q: z.infer<typeof InboxQuery>) {
    return this.notifications.inbox(me(scope), q)
  }

  @Post("read-all")
  @RequirePermission("notification:update")
  @ApiZodResponse(201, Updated)
  readAll(@Tenant() scope: TenantScope) {
    return this.notifications.markRead(me(scope))
  }

  @Post(":id/read")
  @RequirePermission("notification:update")
  @ApiZodResponse(201, Updated)
  read(@Tenant() scope: TenantScope, @Param("id", ParseUUIDPipe) id: string) {
    return this.notifications.markRead(me(scope), id)
  }

  @Get("workflows")
  @RequirePermission("notification:read")
  @ApiZodResponse(200, z.array(WorkflowInfo))
  workflows() {
    return listWorkflows()
  }

  @Get("preferences")
  @RequirePermission("notification:read")
  @ApiZodResponse(200, z.array(Preference))
  preferences(@Tenant() scope: TenantScope) {
    return this.notifications.preferences(me(scope))
  }

  @Put("preferences")
  @RequirePermission("notification:update")
  @ApiZodBody(Preference)
  @ApiZodResponse(200, z.array(Preference))
  setPreference(@Tenant() scope: TenantScope, @Body(new ZodValidationPipe(Preference)) body: z.infer<typeof Preference>) {
    return this.notifications.setPreference(me(scope), body)
  }
}
