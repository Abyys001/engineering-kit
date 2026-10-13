# Infrastructure: local, container and CI baselines

| Piece | Where | Notes |
|---|---|---|
| Local services | `starters/docker-compose.yml` | Postgres 18 + pgvector 0.8.1 (:5442), Valkey 8.1 (:6380, `noeviction`), RustFS 1.0.1 S3 (:9000/:9001), Mailpit (:1025/:8025). All permissive licences, pinned tags, defaults off common ports |
| Env | `starters/.env.example` → `.env` | Local defaults only. Production secrets come from the platform's secret store |
| API image | `starters/backend-api/Dockerfile` | Multi-stage, `node:24-slim`, non-root uid 10001. Build after `vendor-kit.sh` |
| CI template | `infrastructure/github-actions/starter-ci.yml` | Typecheck + unit tests, then e2e against service containers, then the image build. Copy into a product repo |

Why these images:
- **Valkey (BSD-3)** instead of Redis 8 (AGPL/SSPL/RSAL tri-licence).
- **RustFS (Apache-2.0)** instead of MinIO, whose community Docker images stopped being published in 2025.
  Code only uses the S3 API, so any S3-compatible store works in production (AWS S3, R2, GCS interop,
  SeaweedFS).
