# jobs (BullMQ on Valkey: typed jobs, retries, dead-letter queue, outbox relay)

| Export | Purpose |
|---|---|
| `defineJob("queue.name", zodSchema, options?)` | Typed job. The payload is validated on enqueue |
| `JobsModule.forRoot({ url, queues })` | BullMQ connection, the queues, and a `<queue>-dlq` for each |
| `JobsService.enqueue(job, payload)` | Enqueue with `DEFAULT_JOB_OPTIONS`: 5 attempts, exponential backoff from 2 s, failures kept |
| `DeadLetteringProcessor` | Base class for `@Processor`s: exhausted jobs are copied to the DLQ with the error |
| `OutboxRelay` | Publishes `outbox` rows (backend/database) to their job with `jobId = outbox id` (at-least-once, so handlers must be idempotent). Multi-instance safe (`SKIP LOCKED`) |

- **Valkey:** BSD-3, and BullMQ-compatible. It must run with `maxmemory-policy noeviction`.
- **Bull Board:** optional (`@bull-board/nestjs` + `@bull-board/express`, MIT). Mount it behind an
  admin-only permission, never publicly.
- **Process split:** the relay runs in-process by default. In production, set `OUTBOX_RELAY=off` on API
  pods and run a worker deployment.
