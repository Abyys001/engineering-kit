import { type DynamicModule, Global, Inject, Module, type OnApplicationShutdown } from "@nestjs/common"
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

/** Request-path database: connects as the non-owner API role, so row-level security applies. */
export const DB = Symbol("DB")
/** Owner connection for system work that is not tenant-scoped (outbox relay, migrations, seeds). */
export const DB_ADMIN = Symbol("DB_ADMIN")
const POOLS = Symbol("DB_POOLS")

export type Database = NodePgDatabase

export interface DatabaseOptions {
  /** API role (e.g. app_user) connection string. */
  url: string
  /** Owner role connection string; defaults to `url`. */
  adminUrl?: string
  poolSize?: number
}

@Global()
@Module({})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(POOLS) private readonly pools: Pool[]) {}

  static forRoot(options: DatabaseOptions): DynamicModule {
    const app = new Pool({ connectionString: options.url, max: options.poolSize ?? 10 })
    const admin = options.adminUrl && options.adminUrl !== options.url ? new Pool({ connectionString: options.adminUrl, max: 3 }) : app
    return {
      module: DatabaseModule,
      providers: [
        { provide: POOLS, useValue: [...new Set([app, admin])] },
        { provide: DB, useValue: drizzle(app, { casing: "snake_case" }) },
        { provide: DB_ADMIN, useValue: drizzle(admin, { casing: "snake_case" }) },
      ],
      exports: [DB, DB_ADMIN],
    }
  }

  async onApplicationShutdown() {
    await Promise.all(this.pools.map((p) => p.end()))
  }
}
