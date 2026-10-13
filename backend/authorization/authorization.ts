import {
  type CanActivate,
  Controller,
  createParamDecorator,
  type ExecutionContext,
  ForbiddenException,
  Get,
  Inject,
  Injectable,
  Query,
  SetMetadata,
  UnauthorizedException,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import type { Request } from "express"
import { z } from "zod"

import type { Auth } from "../authentication/auth"
import { AUTH } from "../authentication/authentication.module"
import type { TenantScope } from "../database/tenant"
import { ApiZodQuery, ApiZodResponse, ZodValidationPipe } from "../http/zod"
import { PermissionsService } from "../permissions/permissions.service"

import { can, parsePermission, type CanResult } from "./can"

const PERMISSION = "kit:permission"

/** Route needs an active organization (tenant) and this permission, e.g. `@RequirePermission("project:create")`. */
export const RequirePermission = (permission: string) => {
  parsePermission(permission)
  return SetMetadata(PERMISSION, permission)
}

type AuthedRequest = Request & {
  session?: { session?: { activeOrganizationId?: string | null }; user?: { id: string } }
  user?: { id: string }
  tenant?: TenantScope
  permissions?: string[]
}

function sessionScope(req: AuthedRequest): { userId?: string; tenantId?: string | null } {
  const s = req.session
  return { userId: s?.user?.id ?? req.user?.id, tenantId: s?.session?.activeOrganizationId }
}

/**
 * Runs after Better Auth's global AuthGuard. For routes with @RequirePermission it requires an active
 * organization, loads the member's permissions and rejects with 403 otherwise. The resolved scope is
 * put on the request for @Tenant().
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissions: PermissionsService,
    @Inject(AUTH) private readonly auth: Auth,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string | undefined>(PERMISSION, [ctx.getHandler(), ctx.getClass()])
    if (!required) return true
    const req = ctx.switchToHttp().getRequest<AuthedRequest>()
    // Nest doesn't order global guards across modules: resolve the session here if Better Auth's
    // AuthGuard hasn't attached it yet (the cookie cache makes this cheap).
    if (!req.session) {
      const headers = new Headers()
      for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v)
      const session = await this.auth.api.getSession({ headers })
      if (session) {
        req.session = session as AuthedRequest["session"]
        req.user = session.user
      }
    }
    const { userId, tenantId } = sessionScope(req)
    // Global guard order across modules isn't guaranteed, so don't rely on AuthGuard having run first.
    if (!userId) throw new UnauthorizedException("Sign in first")
    if (!tenantId) throw new ForbiddenException("Select an organization first (no active organization on this session)")
    req.permissions ??= await this.permissions.permissionsFor(tenantId, userId)
    const [resource, action] = parsePermission(required)
    const result = can(req.permissions, { resource, action })
    if (!result.can) throw new ForbiddenException(result.reason)
    req.tenant = { tenantId, userId }
    ;(req as { tenantId?: string }).tenantId = tenantId
    return true
  }
}

/** The tenant scope resolved by PermissionGuard; pass it to withTenant(). */
export const Tenant = createParamDecorator((_: unknown, ctx: ExecutionContext): TenantScope => {
  const req = ctx.switchToHttp().getRequest<AuthedRequest>()
  if (!req.tenant) throw new Error("@Tenant() needs @RequirePermission() on the route")
  return req.tenant
})

const CurrentRequest = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest())

const CanQuery = z.object({ resource: z.string().min(1), action: z.string().min(1) })
const PermissionsResponse = z.object({ tenantId: z.string().nullable(), permissions: z.array(z.string()) })
const CanResponse = z.object({ can: z.boolean(), reason: z.string().optional() })

/** Refine-compatible access control endpoints for UIs (hide/disable what the user can't do). */
@Controller("access")
export class AccessController {
  constructor(private readonly permissions: PermissionsService) {}

  @Get("permissions")
  @ApiZodResponse(200, PermissionsResponse)
  async list(@Query() _q: unknown, @CurrentRequest() req: AuthedRequest): Promise<{ tenantId: string | null; permissions: string[] }> {
    const { userId, tenantId } = sessionScope(req)
    if (!userId || !tenantId) return { tenantId: tenantId ?? null, permissions: [] }
    return { tenantId, permissions: await this.permissions.permissionsFor(tenantId, userId) }
  }

  @Get("can")
  @ApiZodQuery(CanQuery)
  @ApiZodResponse(200, CanResponse)
  async can(@Query(new ZodValidationPipe(CanQuery)) q: z.infer<typeof CanQuery>, @CurrentRequest() req: AuthedRequest): Promise<CanResult> {
    const { userId, tenantId } = sessionScope(req)
    if (!userId || !tenantId) return { can: false, reason: "no active organization" }
    return can(await this.permissions.permissionsFor(tenantId, userId), q)
  }
}

