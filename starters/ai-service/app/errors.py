from dataclasses import dataclass, field
from typing import Any

TITLES = {
    400: "Bad request", 401: "Unauthorized", 403: "Forbidden", 404: "Not found", 409: "Conflict",
    413: "Payload too large", 502: "Bad gateway", 422: "Validation failed", 429: "Too many requests", 500: "Internal server error",
}


@dataclass
class ProblemError(Exception):
    """Raise anywhere; the handler renders it as RFC 9457 application/problem+json."""

    status: int
    detail: str | None = None
    type: str = "about:blank"
    errors: list[dict[str, str]] = field(default_factory=list)
    headers: dict[str, str] = field(default_factory=dict)


def problem_body(status: int, *, instance: str, request_id: str | None, detail: str | None = None,
                 type_: str = "about:blank", errors: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Same shape as the NestJS backend's ProblemDetailsFilter (type,title,status,detail,instance,requestId,errors)."""
    body: dict[str, Any] = {"type": type_, "title": TITLES.get(status, "Error"), "status": status}
    if detail:
        body["detail"] = detail
    body["instance"] = instance
    if request_id:
        body["requestId"] = request_id
    if errors:
        body["errors"] = errors
    return body
