from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=('../.env', '.env'), env_file_encoding='utf-8', extra='ignore')

    APP_NAME: str = 'AI Tutor Center API'
    ENVIRONMENT: str = 'development'
    DATABASE_URL: str = 'postgresql+psycopg2://postgres:postgres@localhost:5432/tutor_center'
    SECRET_KEY: str = 'change-this-secret-key'
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    # Keep this as a plain string so Docker/.env can use a simple comma-separated value.
    # Example: BACKEND_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
    BACKEND_CORS_ORIGINS: str = 'http://localhost:5173,http://127.0.0.1:5173'
    GEMINI_API_KEY: str | None = None
    GEMINI_MODEL: str = 'gemini-2.5-flash'
    UPLOAD_DIR: str = 'uploads'

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.BACKEND_CORS_ORIGINS.split(',') if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
