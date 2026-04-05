import secrets
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    SECRET_KEY: str = secrets.token_urlsafe(32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    DATABASE_URL: str = "sqlite:///./lobster_dynasty.db"
    API_V1_PREFIX: str = "/api"

    MODELSCOPE_API_KEY: Optional[str] = None
    MODELSCOPE_API_BASE: str = "https://api-inference.modelscope.cn/v1"
    QWEN_MODEL_NAME: str = "Qwen/Qwen3.5-122B-A10B"
    QWEN_MAX_TOKENS: int = 65536
    QWEN_TEMPERATURE: float = 1.0
    QWEN_TOP_P: float = 0.95
    QWEN_PRESENCE_PENALTY: float = 1.5

    OPENAI_API_KEY: Optional[str] = None

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
