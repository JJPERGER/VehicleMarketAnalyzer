from redis.asyncio import Redis, ConnectionPool

from app.core.config import settings

pool = ConnectionPool.from_url(
    settings.REDIS_URL,
    max_connections=20,
    decode_responses=True,
)

redis_client = Redis(connection_pool=pool)


async def get_redis_client() -> Redis:
    return redis_client


async def close_redis() -> None:
    await redis_client.aclose()
