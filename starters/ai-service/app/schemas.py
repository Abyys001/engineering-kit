from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

# Input bounds live here (and in Settings.max_document_chars) so oversized payloads are rejected before any model call.


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class DocumentIn(Strict):
    title: str = Field(min_length=1, max_length=200)
    text: str = Field(min_length=1, description="Plain text or Markdown")
    source: str | None = Field(default=None, max_length=500)


class DocumentOut(BaseModel):
    id: UUID
    title: str
    source: str | None
    created_at: datetime
    chunks: int


class SearchIn(Strict):
    query: str = Field(min_length=1, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=50)


class HitOut(BaseModel):
    chunk_id: UUID
    document_id: UUID
    ord: int
    content: str
    score: float = Field(description="Reciprocal-rank-fusion score (higher is better)")
    vector_score: float | None = Field(description="Cosine similarity; null if not in vector candidates")
    text_score: float | None = Field(description="ts_rank_cd; null if no full-text match")


class SearchOut(BaseModel):
    results: list[HitOut]


class ChatIn(Strict):
    message: str = Field(min_length=1, max_length=4000)


class Citation(BaseModel):
    chunk_id: UUID
    document_id: UUID
    ord: int
    score: float


class ChatOut(BaseModel):
    answer: str
    citations: list[Citation]
