import hashlib
import math
import re
from typing import Protocol

from pydantic_ai.embeddings import Embedder

from app.config import Settings

_TOKEN = re.compile(r"\w+", re.UNICODE)


class EmbeddingService(Protocol):
    dim: int

    async def embed_documents(self, texts: list[str]) -> list[list[float]]: ...
    async def embed_query(self, text: str) -> list[float]: ...


def hash_embedding(text: str, dim: int) -> list[float]:
    """Deterministic, offline bag-of-words embedding (feature hashing, L2-normalised).

    Texts sharing words get a high cosine similarity, so search ranking is meaningful in tests
    without any model. Not a semantic model: never use it outside AI_MOCK_MODE.
    """
    vec = [0.0] * dim
    for tok in _TOKEN.findall(text.lower()) or [""]:
        h = hashlib.sha256(tok.encode()).digest()
        vec[int.from_bytes(h[:4], "big") % dim] += 1.0 if h[4] & 1 else -1.0
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]


class MockEmbeddings:
    def __init__(self, dim: int) -> None:
        self.dim = dim

    async def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return [hash_embedding(t, self.dim) for t in texts]

    async def embed_query(self, text: str) -> list[float]:
        return hash_embedding(text, self.dim)


class ProviderEmbeddings:
    """PydanticAI Embedder (OpenAI, Google, Cohere, local OpenAI-compatible servers...)."""

    BATCH = 64

    def __init__(self, model: str, dim: int) -> None:
        self.dim = dim
        self._embedder = Embedder(model)

    def _check(self, vectors: list[list[float]]) -> list[list[float]]:
        for v in vectors:
            if len(v) != self.dim:
                raise RuntimeError(f"embedding model returned {len(v)} dims, EMBEDDING_DIM is {self.dim}")
        return vectors

    async def embed_documents(self, texts: list[str]) -> list[list[float]]:
        out: list[list[float]] = []
        for i in range(0, len(texts), self.BATCH):
            res = await self._embedder.embed_documents(texts[i : i + self.BATCH])
            out.extend([list(map(float, e)) for e in res.embeddings])
        return self._check(out)

    async def embed_query(self, text: str) -> list[float]:
        res = await self._embedder.embed_query(text)
        return self._check([list(map(float, res.embeddings[0]))])[0]


def build_embeddings(s: Settings) -> EmbeddingService:
    if s.ai_mock_mode:
        return MockEmbeddings(s.embedding_dim)
    assert s.embedding_model  # enforced by Settings
    return ProviderEmbeddings(s.embedding_model, s.embedding_dim)
