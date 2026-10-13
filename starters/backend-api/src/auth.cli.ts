// Entry point for the Better Auth CLI (`npx @better-auth/cli generate`), which reads `auth` from here
// to emit the Drizzle schema into backend/authentication/schema.ts. Not imported by the app.
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import { createAuth } from "./modules/authentication/auth"

export const auth = createAuth({
  db: drizzle(new Pool({ connectionString: process.env.DATABASE_URL }), { casing: "snake_case" }),
  secret: "cli-only-secret-cli-only-secret-0000",
  baseURL: "http://localhost:3000",
  trustedOrigins: ["http://localhost:3001"],
  appName: "App",
  sendEmail: async () => {},
})
