import { type DynamicModule, Module } from "@nestjs/common"
import { APP_FILTER, APP_GUARD } from "@nestjs/core"
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler"
import { drizzle } from "drizzle-orm/node-postgres"
import type { Redis } from "ioredis"
import { Pool } from "pg"

import type { Env } from "./config/env"
import { HealthController } from "./health.controller"
import { AuditLogModule } from "./modules/audit-log/audit-log.module"
import { createAuth } from "./modules/authentication/auth"
import { AuthenticationModule } from "./modules/authentication/authentication.module"
import { AuthorizationModule } from "./modules/authorization/authorization.module"
import { DatabaseModule } from "./modules/database/database.module"
import { FileStorageModule } from "./modules/file-storage/file-storage.module"
import { ProblemDetailsFilter } from "./modules/http/problem.filter"
import { REDIS, RedisModule } from "./modules/http/redis.module"
import { RedisThrottlerStorage } from "./modules/http/redis-throttler.storage"
import { JobsModule } from "./modules/jobs/jobs.module"
import { LoggingModule } from "./modules/logging/logging.module"
import { MailerService } from "./modules/notifications/mailer.service"
import { NotificationsModule } from "./modules/notifications/notifications.module"
import { PermissionsModule } from "./modules/permissions/permissions.module"
import { ProjectsModule } from "./projects/projects.module"

@Module({})
export class AppModule {
  static forRoot(env: Env): DynamicModule {
    const mailerOptions = { smtpUrl: env.SMTP_URL, from: env.MAIL_FROM, appName: env.APP_NAME }
    // Better Auth needs its own owner-role connection (identity tables are global, no RLS).
    const auth = createAuth({
      db: drizzle(new Pool({ connectionString: env.DATABASE_URL, max: 5 }), { casing: "snake_case" }),
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.BETTER_AUTH_URL,
      trustedOrigins: [env.WEB_ORIGIN, ...env.EXTRA_ORIGINS.split(",").filter(Boolean)],
      appName: env.APP_NAME,
      requireEmailVerification: env.REQUIRE_EMAIL_VERIFICATION,
      rateLimit: env.NODE_ENV !== "test",
      sendEmail: (mail) => mailer.send(mail).then(() => undefined),
      social: {
        ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } } : {}),
        ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET ? { github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET } } : {}),
      },
    })
    const mailer = new MailerService(mailerOptions)

    return {
      module: AppModule,
      imports: [
        LoggingModule.forRoot({ level: env.LOG_LEVEL }),
        DatabaseModule.forRoot({ url: env.DATABASE_APP_URL, adminUrl: env.DATABASE_URL }),
        RedisModule.forRoot(env.REDIS_URL),
        ThrottlerModule.forRootAsync({
          inject: [REDIS],
          useFactory: (redis: Redis) => ({ throttlers: [{ name: "default", ttl: 60_000, limit: 300 }], storage: new RedisThrottlerStorage(redis) }),
        }),
        AuthenticationModule.forRoot(auth),
        PermissionsModule,
        AuthorizationModule,
        JobsModule.forRoot({ url: env.REDIS_URL, queues: ["notifications", "files"] }),
        NotificationsModule.forRoot({ mailer: mailerOptions }),
        FileStorageModule.forRoot({
          endpoint: env.S3_ENDPOINT,
          region: env.S3_REGION,
          accessKeyId: env.S3_ACCESS_KEY,
          secretAccessKey: env.S3_SECRET_KEY,
          bucket: env.S3_BUCKET,
          ensureBucket: env.NODE_ENV !== "production",
          corsOrigins: [env.WEB_ORIGIN, ...env.EXTRA_ORIGINS.split(",").filter(Boolean)],
        }),
        AuditLogModule,
        ProjectsModule,
      ],
      controllers: [HealthController],
      providers: [
        { provide: APP_FILTER, useClass: ProblemDetailsFilter },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    }
  }
}
