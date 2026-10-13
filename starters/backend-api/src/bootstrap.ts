import "reflect-metadata"

import type { INestApplication } from "@nestjs/common"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import helmet from "helmet"
import { Logger } from "nestjs-pino"

import { AppModule } from "./app.module"
import type { Env } from "./config/env"

/** Shared by main.ts, the OpenAPI export and e2e tests, so all three run the same app. */
export async function createApp(env: Env, options: { logger?: boolean } = {}): Promise<INestApplication> {
  // bodyParser: false — Better Auth's module re-adds parsers after its own raw-body routes.
  const app = await NestFactory.create(AppModule.forRoot(env), { bodyParser: false, bufferLogs: true, logger: options.logger === false ? false : undefined })
  if (options.logger !== false) app.useLogger(app.get(Logger))
  app.use(helmet())
  // Credentialed CORS only for known web origins (cookies carry the session). CSRF: Better Auth checks
  // Origin on its routes; mutating API routes require JSON bodies, which browsers can't send cross-site
  // without a CORS preflight that this allow-list rejects.
  app.enableCors({ origin: [env.WEB_ORIGIN, ...env.EXTRA_ORIGINS.split(",").filter(Boolean)], credentials: true })
  app.enableShutdownHooks()
  return app
}

export function openApiDocument(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle("Kit backend API")
    .setDescription("Generated from the NestJS controllers + Zod schemas. Errors are RFC 9457 problem+json.")
    .setVersion("1.0.0")
    .setOpenAPIVersion("3.1.0")
    .addCookieAuth("better-auth.session_token")
    .build()
  const doc = SwaggerModule.createDocument(app, config)
  // Every operation can fail with an RFC 9457 problem: declare it once so generated clients type errors.
  doc.components ??= {}
  doc.components.schemas = {
    ...doc.components.schemas,
    Problem: {
      type: "object",
      required: ["type", "title", "status"],
      properties: {
        type: { type: "string" },
        title: { type: "string" },
        status: { type: "integer" },
        detail: { type: "string" },
        instance: { type: "string" },
        requestId: { type: "string" },
        errors: { type: "array", items: { type: "object", required: ["path", "message"], properties: { path: { type: "string" }, message: { type: "string" }, code: { type: "string" } } } },
      },
    },
  }
  for (const item of Object.values(doc.paths)) {
    for (const op of Object.values(item) as { responses?: Record<string, unknown> }[]) {
      if (op?.responses) op.responses.default = { description: "Problem (RFC 9457)", content: { "application/problem+json": { schema: { $ref: "#/components/schemas/Problem" } } } }
    }
  }
  return doc
}
