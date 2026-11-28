from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings


class Base(DeclarativeBase):
    pass


def get_async_database_url(url: str) -> str:
    """Normalize database URL for async SQLAlchemy drivers."""
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+asyncpg://", 1)
    if url.startswith("postgresql://") and not url.startswith("postgresql+asyncpg://"):
        return url.replace("postgresql://", "postgresql+asyncpg://", 1)
    return url


def get_engine_args(url: str) -> dict:
    """Return driver-appropriate engine arguments and connection pooling."""
    args = {"echo": False, "future": True}

    if "sqlite" in url:
        args["connect_args"] = {"check_same_thread": False}
    elif "postgresql" in url:
        args["pool_size"] = 10
        args["max_overflow"] = 20
        args["pool_pre_ping"] = True

    return args


db_url = get_async_database_url(settings.DATABASE_URL)
engine = create_async_engine(db_url, **get_engine_args(db_url))

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def init_db():
    """Create all tables on startup if they do not exist."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db():
    """FastAPI dependency — yields a DB session per request with auto-commit/rollback."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
