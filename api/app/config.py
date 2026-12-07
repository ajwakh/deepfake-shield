"""Settings come from the environment (or a local .env file), never from code."""
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", extra="ignore", protected_namespaces=()
    )

    database_url: str
    jwt_secret: str
    token_minutes: int = 60
    cors_origins: str = "http://localhost:5173"
    storage_backend: str = "local"
    storage_dir: str = "storage_data"
    supabase_url: str = ""
    supabase_service_key: str = ""
    model_url: str = ""
    model_dir: str = "models"
    model_sha256: str = ""
    upload_retention_minutes: int = 60
    scans_per_hour: int = 20

    @field_validator("jwt_secret")
    @classmethod
    def secret_must_be_real(cls, value: str) -> str:
        if len(value) < 32 or value.startswith("paste-"):
            raise ValueError(
                "JWT_SECRET must be a random value of at least 32 characters. "
                "Generate one with: python -c \"import secrets; "
                "print(secrets.token_urlsafe(48))\""
            )
        return value

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
