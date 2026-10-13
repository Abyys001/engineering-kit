-- pgvector 0.8 (image: pgvector/pgvector:0.8.1-pg18). Dimension must match the embedding model.
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE doc_chunk (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id text NOT NULL,
  document_id uuid NOT NULL,
  content text NOT NULL,
  embedding vector(1536) NOT NULL
);
-- HNSW for cosine distance; build after bulk loads, tune ef_search per query.
CREATE INDEX doc_chunk_embedding ON doc_chunk USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64);
CREATE INDEX doc_chunk_tenant ON doc_chunk (tenant_id);

-- Top-k inside one tenant (RLS adds the tenant filter for app_user; keep it explicit for the planner).
-- pgvector 0.8 iterative scans keep recall when the filter is selective:
SET hnsw.iterative_scan = relaxed_order;
SELECT id, content, 1 - (embedding <=> $1::vector) AS similarity
FROM doc_chunk
WHERE tenant_id = current_setting('app.tenant_id', true)
ORDER BY embedding <=> $1::vector
LIMIT 8;
-- A full RAG implementation (chunking, hybrid search with full-text + RRF) is in starters/ai-service.
