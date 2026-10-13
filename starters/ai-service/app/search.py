from dataclasses import dataclass
from uuid import UUID

import asyncpg

RRF_K = 60


def rrf_fuse(rankings: list[list[UUID]], k: int = RRF_K) -> dict[UUID, float]:
    """Reciprocal rank fusion: score(d) = sum over rankings of 1 / (k + rank), rank starting at 1."""
    scores: dict[UUID, float] = {}
    for ranking in rankings:
        for rank, item in enumerate(ranking, start=1):
            scores[item] = scores.get(item, 0.0) + 1.0 / (k + rank)
    return scores


@dataclass
class Hit:
    chunk_id: UUID
    document_id: UUID
    ord: int
    content: str
    score: float
    vector_score: float | None = None
    text_score: float | None = None


async def hybrid_search(conn: asyncpg.Connection, query: str, query_vec: list[float], top_k: int) -> list[Hit]:
    """Vector (cosine) + full-text candidates, fused with RRF. `conn` must be inside a tenant_tx.

    RLS filters rows *after* the HNSW scan, which can starve small tenants of results; iterative
    scan (pgvector >= 0.8) keeps scanning until enough rows pass the policy.
    """
    candidates = max(top_k * 4, 20)
    await conn.execute("select set_config('hnsw.iterative_scan', 'relaxed_order', true)")
    vrows = await conn.fetch(
        """select id, document_id, ord, content, 1 - (embedding <=> $1) as score
           from ai_chunk order by embedding <=> $1 limit $2""",
        query_vec, candidates,
    )
    trows = await conn.fetch(
        """select id, document_id, ord, content, ts_rank_cd(tsv, q) as score
           from ai_chunk, websearch_to_tsquery('simple', $1) q
           where tsv @@ q order by score desc limit $2""",
        query, candidates,
    )
    rows = {r["id"]: r for r in [*vrows, *trows]}
    vscore = {r["id"]: float(r["score"]) for r in vrows}
    tscore = {r["id"]: float(r["score"]) for r in trows}
    fused = rrf_fuse([[r["id"] for r in vrows], [r["id"] for r in trows]])
    ranked = sorted(fused, key=lambda i: fused[i], reverse=True)[:top_k]
    return [
        Hit(i, rows[i]["document_id"], rows[i]["ord"], rows[i]["content"], fused[i], vscore.get(i), tscore.get(i))
        for i in ranked
    ]
