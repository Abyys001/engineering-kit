# file-storage (S3-compatible: presigned upload/download, scan hook, image variants)

Flow: `POST /files/uploads` → the client `PUT`s straight to S3 → `POST /files/:id/complete` → **scan**
job → when clean (and an image) a **variants** job writes WebP at 320/1024 px → `GET /files/:id/download`
returns a presigned URL.

| Piece | Notes |
|---|---|
| `file` table | Tenant-scoped (RLS), status `pending → scanning → clean / infected / failed` |
| Keys | `<tenant>/<yyyy>/<mm>/<uuid>/<sanitised name>`. User input never forms path segments |
| Policy | `UPLOAD_POLICY`: allowed types and 25 MB max. The presigned PUT signs `content-type` + `content-length`, and completion re-checks with `HEAD` |
| Scan hook | `FILE_SCANNER` (`FileScanner`). The default `NoopScanner` passes everything; plug in ClamAV for production |
| Variants | sharp: auto-rotate, WebP q80, never enlarges |
| Downloads | 5-minute presigned GET with `Content-Disposition: attachment`; only for `clean` files |
| Permissions | `file:create`, `file:read` |

- **Local:** RustFS (Apache-2.0, S3-compatible) from `starters/docker-compose.yml`, with `ensureBucket: true`.
- **Production:** S3/R2/GCS-interop with a pre-created bucket, CORS limited to the web origin, and
  lifecycle rules for abandoned `pending` objects.
