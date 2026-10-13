import "dotenv/config"

import { writeFileSync } from "node:fs"

import { createApp, openApiDocument } from "./bootstrap"
import { loadEnv } from "./config/env"

/** Writes openapi.json — the single contract the web (Orval) and Flutter clients are generated from. */
async function main() {
  process.env.OUTBOX_RELAY = "off"
  const app = await createApp(loadEnv(), { logger: false })
  await app.init()
  writeFileSync("openapi.json", `${JSON.stringify(openApiDocument(app), null, 2)}\n`)
  await app.close()
  console.log("openapi.json written")
}

void main()
