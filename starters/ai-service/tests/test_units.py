import math
from uuid import uuid4

import pytest

from app.chunking import chunk_text
from app.embeddings import MockEmbeddings, hash_embedding
from app.search import rrf_fuse


def test_chunker_respects_size_and_overlap():
    text = " ".join(f"word{i}" for i in range(1000))
    chunks = chunk_text(text, size=300, overlap=50)
    assert len(chunks) > 5
    assert all(len(c) <= 300 for c in chunks)
    # consecutive chunks share text
    assert any(chunks[i][-20:] in chunks[i + 1] for i in range(len(chunks) - 1))
    # nothing is lost: every word appears
    joined = " ".join(chunks)
    assert all(f"word{i}" in joined for i in (0, 500, 999))


def test_chunker_prefers_paragraph_breaks():
    text = ("a" * 400 + "\n\n" + "b" * 400)
    chunks = chunk_text(text, size=600, overlap=50)
    assert chunks[0] == "a" * 400


def test_chunker_short_empty_and_invalid():
    assert chunk_text("hello", 100, 10) == ["hello"]
    assert chunk_text("   \n ", 100, 10) == []
    with pytest.raises(ValueError):
        chunk_text("x", 100, 100)


def test_chunker_always_terminates_without_break_chars():
    assert len(chunk_text("x" * 5000, 500, 100)) >= 10


def test_rrf_fuse_ranks_items_present_in_both_lists_first():
    a, b, c = uuid4(), uuid4(), uuid4()
    scores = rrf_fuse([[a, b], [c, b]], k=60)
    assert scores[b] == pytest.approx(1 / 62 + 1 / 62)
    assert scores[a] == pytest.approx(1 / 61)
    assert max(scores, key=scores.get) == b


async def test_mock_embeddings_deterministic_normalised_and_related():
    e = MockEmbeddings(256)
    v1, v2 = await e.embed_query("the quick brown fox"), await e.embed_query("the quick brown fox")
    assert v1 == v2 and len(v1) == 256
    assert math.isclose(sum(x * x for x in v1), 1.0, rel_tol=1e-9)
    related = hash_embedding("quick brown fox jumps", 256)
    unrelated = hash_embedding("quarterly revenue forecast", 256)
    dot = lambda x, y: sum(p * q for p, q in zip(x, y))  # noqa: E731
    assert dot(v1, related) > dot(v1, unrelated)
