-- Ranked full-text search with a generated tsvector. 'english' stems; use 'simple' for Persian/Arabic
-- or mixed-language text (no stemming, still tokenised), or pg_trgm for fuzzy matching on short fields.
ALTER TABLE project
  ADD COLUMN search tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('simple', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(description, '')), 'B')
  ) STORED;
CREATE INDEX project_search ON project USING gin (search);

SELECT id, name, ts_rank_cd(search, q) AS rank
FROM project, websearch_to_tsquery('simple', $1) AS q
WHERE search @@ q AND deleted_at IS NULL
ORDER BY rank DESC, id DESC
LIMIT 20;
