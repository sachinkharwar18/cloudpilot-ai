from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "CloudPilot AI"
    ENVIRONMENT: str = "production"
    SECRET_KEY: str = "production-secret-key-change-in-production-please-min-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120

    # Hosted PostgreSQL (Supabase / Neon / AWS RDS / Railway / Render)
    # Default fallback to async SQLite for local dev
    DATABASE_URL: str = "sqlite+aiosqlite:///./cloudpilot.db"
    REDIS_URL: str = "redis://localhost:6379"

    # Cloud Provider AWS credentials (optional for customer IAM delegation)
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_REGION: str = "ap-south-1"

    # CORS origins: includes Web, Mobile (Capacitor), and Desktop (Electron)
           
    CORS_ORIGINS: str = (
        "http://localhost:5173,"
        "http://localhost:3000,"
        "http://127.0.0.1:3000,"
        "capacitor://localhost,"
        "https://localhost,"
        "http://localhost,"
        "https://cloudpilot-ai-frontend.onrender.com"
    )

    @property
    def cors_origins_list(self) -> List[str]:
        if self.CORS_ORIGINS.strip() == "*":
            return ["*"]
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
