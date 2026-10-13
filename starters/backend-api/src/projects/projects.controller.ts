import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiHeader, ApiTags } from "@nestjs/swagger"
import { z } from "zod"

import { RequirePermission, Tenant } from "../modules/authorization/authorization"
import type { TenantScope } from "../modules/database/tenant"
import { IdempotencyInterceptor } from "../modules/http/idempotency.interceptor"
import { ApiZodBody, ApiZodQuery, ApiZodResponse, ZodValidationPipe } from "../modules/http/zod"

import { ProjectsService } from "./projects.service"

const Money = z.object({
  /** Integer minor units as a string (bigint-safe over JSON). */
  minor: z.string().regex(/^-?\d{1,18}$/),
  currency: z.string().regex(/^[A-Z]{3}$/),
})
export const ProjectCreate = z.object({ name: z.string().trim().min(1).max(120), description: z.string().max(2000).optional(), budget: Money })
export const ProjectUpdate = ProjectCreate.partial()
export const Project = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  budget: Money,
  createdAt: z.string(),
  updatedAt: z.string(),
})
const ListQuery = z.object({ before: z.string().uuid().optional(), limit: z.coerce.number().int().min(1).max(100).default(20) })
const ProjectPage = z.object({ items: z.array(Project), nextCursor: z.string().uuid().nullable() })

@ApiTags("projects")
@Controller("projects")
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @RequirePermission("project:read")
  @ApiZodQuery(ListQuery)
  @ApiZodResponse(200, ProjectPage)
  list(@Tenant() scope: TenantScope, @Query(new ZodValidationPipe(ListQuery)) q: z.infer<typeof ListQuery>) {
    return this.projects.list(scope, q)
  }

  @Get(":id")
  @RequirePermission("project:read")
  @ApiZodResponse(200, Project)
  get(@Tenant() scope: TenantScope, @Param("id", ParseUUIDPipe) id: string) {
    return this.projects.get(scope, id)
  }

  @Post()
  @RequirePermission("project:create")
  @UseInterceptors(IdempotencyInterceptor)
  @ApiHeader({ name: "Idempotency-Key", required: false, description: "Retry-safe creation (8–128 URL-safe chars)" })
  @ApiZodBody(ProjectCreate)
  @ApiZodResponse(201, Project, "Created")
  create(@Tenant() scope: TenantScope, @Body(new ZodValidationPipe(ProjectCreate)) body: z.infer<typeof ProjectCreate>) {
    return this.projects.create(scope, body)
  }

  @Patch(":id")
  @RequirePermission("project:update")
  @ApiZodBody(ProjectUpdate)
  @ApiZodResponse(200, Project)
  update(@Tenant() scope: TenantScope, @Param("id", ParseUUIDPipe) id: string, @Body(new ZodValidationPipe(ProjectUpdate)) body: z.infer<typeof ProjectUpdate>) {
    return this.projects.update(scope, id, body)
  }

  @Delete(":id")
  @RequirePermission("project:delete")
  @HttpCode(204)
  remove(@Tenant() scope: TenantScope, @Param("id", ParseUUIDPipe) id: string) {
    return this.projects.remove(scope, id)
  }
}
