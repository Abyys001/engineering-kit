import "dotenv/config"

import { SwaggerModule } from "@nestjs/swagger"

import { createApp, openApiDocument } from "./bootstrap"
import { loadEnv } from "./config/env"

async function main() {
  const env = loadEnv()
  const app = await createApp(env)
  if (env.NODE_ENV !== "production") SwaggerModule.setup("docs", app, () => openApiDocument(app))
  await app.listen(env.PORT)
}

void main()
