import { Module } from "@nestjs/common"
import { APP_GUARD } from "@nestjs/core"

import { AccessController, PermissionGuard } from "./authorization"

/** Registers PermissionGuard globally (after Better Auth's AuthGuard) and the /access endpoints. */
@Module({ controllers: [AccessController], providers: [{ provide: APP_GUARD, useClass: PermissionGuard }] })
export class AuthorizationModule {}
