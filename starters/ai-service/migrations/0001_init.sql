-- Tables owned by ai-service. `{{EMBEDDING_DIM}}` is substituted by app/migrate.py from EMBEDDING_DIM.
-- The API role (ai_user) is created by app/migrate.py from AI_DATABASE_APP_URL, never in SQL.
create extension if not exists vector;

create table ai_document (
  id uuid primary key default uuidv7(),
  tenant_id text not null,
  title text not null,
  source text,
  created_at timestamptz not null default now(),
  unique (id, tenant_id)
);
create index ai_document_tenant_created_idx on ai_document (tenant_id, created_at desc);

create table ai_chunk (
  id uuid primary key default uuidv7(),
  tenant_id text not null,
  document_id uuid not null,
  ord integer not null,
  content text not null,
  embedding vector({{EMBEDDING_DIM}}) not null,
  -- 'simple' = language-neutral (no stemming/stopwords), so it also works for non-English text.
  tsv tsvector generated always as (to_tsvector('simple', content)) stored,
  -- Composite FK: a chunk can never point at another tenant's document.
  foreign key (document_id, tenant_id) references ai_document (id, tenant_id) on delete cascade,
  unique (document_id, ord)
);
create index ai_chunk_tenant_idx on ai_chunk (tenant_id);
create index ai_chunk_embedding_hnsw_idx on ai_chunk using hnsw (embedding vector_cosine_ops);
create index ai_chunk_tsv_gin_idx on ai_chunk using gin (tsv);

grant usage on schema public to ai_user;
grant select, insert, delete on ai_document, ai_chunk to ai_user;

alter table ai_document enable row level security;
alter table ai_document force row level security;
create policy tenant_isolation on ai_document to ai_user
  using (tenant_id = current_setting('app.tenant_id', true))
  with check (tenant_id = current_setting('app.tenant_id', true));
create policy owner_all on ai_document to current_user using (true) with check (true);

alter table ai_chunk enable row level security;
alter table ai_chunk force row level security;
create policy tenant_isolation on ai_chunk to ai_user
  using (tenant_id = current_setting('app.tenant_id', true))
  with check (tenant_id = current_setting('app.tenant_id', true));
create policy owner_all on ai_chunk to current_user using (true) with check (true);
