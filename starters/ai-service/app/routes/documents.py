from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, Response

from app.auth import Principal
from app.chunking import chunk_text
from app.db import tenant_tx
from app.errors import ProblemError
from app.ratelimit import rate_limited
from app.schemas import DocumentIn, DocumentOut

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("", status_code=201, response_model=DocumentOut)
async def create_document(body: DocumentIn, request: Request, p: Principal = Depends(rate_limited)) -> DocumentOut:
    s = request.app.state.settings
    if len(body.text) > s.max_document_chars:
        raise ProblemError(413, f"Document exceeds {s.max_document_chars} characters")
    chunks = chunk_text(body.text, s.chunk_size, s.chunk_overlap)
    if not chunks:
        raise ProblemError(422, "Document has no text", errors=[{"path": "text", "message": "must contain text"}])
    # Embed before taking a DB connection: provider latency must not hold a pooled connection.
    vectors = await request.app.state.embeddings.embed_documents(chunks)
    async with tenant_tx(request.app.state.pool, p.tenant_id) as conn:
        doc = await conn.fetchrow(
            "insert into ai_document (tenant_id, title, source) values ($1, $2, $3) returning id, title, source, created_at",
            p.tenant_id, body.title, body.source,
        )
        await conn.executemany(
            "insert into ai_chunk (tenant_id, document_id, ord, content, embedding) values ($1, $2, $3, $4, $5)",
            [(p.tenant_id, doc["id"], i, c, v) for i, (c, v) in enumerate(zip(chunks, vectors, strict=True))],
        )
    return DocumentOut(**dict(doc), chunks=len(chunks))


@router.get("", response_model=list[DocumentOut])
async def list_documents(
    request: Request, limit: int = Query(50, ge=1, le=200), offset: int = Query(0, ge=0),
    p: Principal = Depends(rate_limited),
) -> list[DocumentOut]:
    async with tenant_tx(request.app.state.pool, p.tenant_id) as conn:
        rows = await conn.fetch(
            """select d.id, d.title, d.source, d.created_at,
                      (select count(*) from ai_chunk c where c.document_id = d.id)::int as chunks
               from ai_document d order by d.created_at desc, d.id desc limit $1 offset $2""",
            limit, offset,
        )
    return [DocumentOut(**dict(r)) for r in rows]


@router.delete("/{document_id}", status_code=204)
async def delete_document(document_id: UUID, request: Request, p: Principal = Depends(rate_limited)) -> Response:
    async with tenant_tx(request.app.state.pool, p.tenant_id) as conn:
        deleted = await conn.fetchval("delete from ai_document where id = $1 returning id", document_id)
    if deleted is None:
        raise ProblemError(404, "Document not found")
    return Response(status_code=204)
