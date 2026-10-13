"""Owner-role migrations: `python -m app.migrate`.

1) ensure the least-privilege API role from AI_DATABASE_APP_URL exists (password from env, never in SQL files);
2) apply migrations/*.sql once each, tracked in `ai_schema_migration`, with {{EMBEDDING_DIM}} substituted.
"""
import asyncio
import re
from pathlib import Path
from urllib.parse import unquote, urlparse

import asyncpg

from app.config import get_settings

MIGRATIONS = Path(__file__).resolve().parent.parent / "migrations"


async def run() -> None:
    s = get_settings()
    app_url = urlparse(s.ai_database_app_url)
    role = unquote(app_url.username or "")
    if not re.fullmatch(r"[a-z_][a-z0-9_]{0,62}", role):
        raise SystemExit(f"unsafe or missing role name in AI_DATABASE_APP_URL: {role!r}")
    conn = await asyncpg.connect(s.database_url)
    try:
        # Identifiers can't be parameterised; the role name is validated above and the password is quoted by Postgres.
        quoted = await conn.fetchval("select quote_literal($1)", unquote(app_url.password or ""))
        verb = "alter" if await conn.fetchval("select 1 from pg_roles where rolname = $1", role) else "create"
        await conn.execute(f"{verb} role {role} login nosuperuser nobypassrls password {quoted}")
        await conn.execute("select pg_advisory_lock(7461001)")
        await conn.execute("create table if not exists ai_schema_migration (name text primary key, applied_at timestamptz not null default now())")
        applied = {r["name"] for r in await conn.fetch("select name from ai_schema_migration")}
        for path in sorted(MIGRATIONS.glob("*.sql")):
            if path.name in applied:
                continue
            sql = path.read_text().replace("{{EMBEDDING_DIM}}", str(s.embedding_dim)).replace("ai_user", role)
            async with conn.transaction():
                await conn.execute(sql)
                await conn.execute("insert into ai_schema_migration (name) values ($1)", path.name)
            print(f"applied {path.name}")
        await conn.execute("select pg_advisory_unlock(7461001)")
        print(f'migrations up to date; API role "{role}" ready')
    finally:
        await conn.close()


if __name__ == "__main__":
    asyncio.run(run())
