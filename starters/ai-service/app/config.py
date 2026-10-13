from functools import lru_cache
from typing import Self

from pydantic import Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Validated environment. Constructing it fails fast on missing/invalid values."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    log_level: str = "INFO"
    port: int = 8000

    database_url: str  # owner role, migrations only
    ai_database_app_url: str  # non-owner role the API runs as (RLS applies)
    redis_url: str

    auth_base_url: str = "http://localhost:3000/api/auth"
    session_cache_ttl_seconds: int = Field(45, ge=0, le=300)
    service_token: SecretStr | None = None
    web_origin: str | None = None

    ai_mock_mode: bool = False
    ai_model: str = "anthropic:claude-sonnet-5-5"
    embedding_model: str | None = None
    embedding_dim: int = Field(1536, ge=8, le=2000)  # pgvector HNSW limit is 2000

    chunk_size: int = Field(1000, ge=200, le=8000)
    chunk_overlap: int = Field(150, ge=0)
    max_document_chars: int = Field(200_000, ge=1)
    rate_limit_per_minute: int = Field(60, ge=1)

    @model_validator(mode="after")
    def _check(self) -> Self:
        if self.chunk_overlap >= self.chunk_size // 2:
            raise ValueError("CHUNK_OVERLAP must be less than half of CHUNK_SIZE")
        if not self.ai_mock_mode and not self.embedding_model:
            raise ValueError("EMBEDDING_MODEL is required when AI_MOCK_MODE is false")
        if self.service_token is not None:
            token = self.service_token.get_secret_value()
            if token == "":
                self.service_token = None
            elif len(token) < 24:
                raise ValueError("SERVICE_TOKEN must be at least 24 characters")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]
