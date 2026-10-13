import re

_BREAKS = ("\n\n", "\n", ". ", "? ", "! ", "。", " ")


def chunk_text(text: str, size: int = 1000, overlap: int = 150) -> list[str]:
    """Character-window chunker that prefers paragraph > line > sentence > word boundaries.

    Each chunk is at most `size` chars; consecutive chunks share ~`overlap` chars so a fact
    straddling a boundary is still retrievable. Markdown needs no special casing: blank lines
    before headings/lists are paragraph breaks.
    """
    if size <= 0 or not 0 <= overlap < size:
        raise ValueError("require size > 0 and 0 <= overlap < size")
    text = re.sub(r"\r\n?", "\n", text).strip()
    chunks: list[str] = []
    start, n = 0, len(text)
    while start < n:
        end = min(start + size, n)
        if end < n:
            # Look for a natural break only in the last 40% of the window so chunks stay reasonably full.
            floor = start + int(size * 0.6)
            for sep in _BREAKS:
                cut = text.rfind(sep, floor, end)
                if cut != -1:
                    end = cut + len(sep)
                    break
        piece = text[start:end].strip()
        if piece:
            chunks.append(piece)
        if end >= n:
            break
        start = max(end - overlap, start + 1)
    return chunks
