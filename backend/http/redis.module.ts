import { type DynamicModule, Global, Inject, Module, type OnApplicationShutdown } from "@nestjs/common"
import { Redis } from "ioredis"

/** Shared Redis/Valkey client for idempotency keys and rate limiting. BullMQ opens its own connections. */
export const REDIS = Symbol("REDIS")

@Global()
@Module({})
export class RedisModule implements OnApplicationShutdown {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  static forRoot(url: string): DynamicModule {
    return {
      module: RedisModule,
      providers: [{ provide: REDIS, useValue: new Redis(url, { maxRetriesPerRequest: 3, lazyConnect: false }) }],
      exports: [REDIS],
    }
  }

  async onApplicationShutdown() {
    await this.redis.quit()
  }
}
