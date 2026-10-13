import "dotenv/config"
import { defineConfig } from "drizzle-kit"

// Migrations are generated from every module schema re-exported by src/db/schema.ts and run as the
// owner role (DATABASE_URL); the API itself connects as app_user so row-level security applies.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "postgres://app:app@localhost:5442/app" },
  casing: "snake_case",
})
