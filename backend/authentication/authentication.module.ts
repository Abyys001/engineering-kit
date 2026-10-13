import { type DynamicModule, Module } from "@nestjs/common"
import { AuthModule } from "@thallesp/nestjs-better-auth"

import type { Auth } from "./auth"

export const AUTH = Symbol("AUTH")

/**
 * Mounts Better Auth at /api/auth and registers its global AuthGuard: every route needs a session
 * unless marked `@AllowAnonymous()` / `@OptionalAuth()` (re-exported below).
 * Body parsing moves into this module (Better Auth needs the raw body); `rawBody` stays available
 * for webhook signature checks.
 */
@Module({})
export class AuthenticationModule {
  static forRoot(auth: Auth): DynamicModule {
    return {
      module: AuthenticationModule,
      global: true,
      imports: [AuthModule.forRoot({ auth, bodyParser: { json: { limit: "1mb" }, urlencoded: { limit: "1mb", extended: true }, rawBody: true } })],
      providers: [{ provide: AUTH, useValue: auth }],
      exports: [AUTH, AuthModule],
    }
  }
}

export { AllowAnonymous, OptionalAuth, Session, type UserSession } from "@thallesp/nestjs-better-auth"
