from fastapi import APIRouter, Depends, Request

from app.auth import Principal
from app.db import tenant_tx
from app.ratelimit import rate_limited
from app.schemas import HitOut, SearchIn, SearchOut
from app.search import hybrid_search

router = APIRouter(tags=["search"])


@router.post("/search", response_model=SearchOut)
async def search(body: SearchIn, request: Request, p: Principal = Depends(rate_limited)) -> SearchOut:
    vec = await request.app.state.embeddings.embed_query(body.query)
    async with tenant_tx(request.app.state.pool, p.tenant_id) as conn:
        hits = await hybrid_search(conn, body.query, vec, body.top_k)
    return SearchOut(results=[HitOut(**h.__dict__) for h in hits])
