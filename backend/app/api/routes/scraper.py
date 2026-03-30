import json
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_redis
from app.schemas.scraper import ScrapingSession, ScrapingStart, ScrapingStatus
from app.services.scraper_service import ScraperService

router = APIRouter(prefix="/scraper", tags=["scraper"])


@router.post("/run", response_model=ScrapingSession)
async def start_scraping(
    params: ScrapingStart,
    db: AsyncSession = Depends(get_db),
) -> ScrapingSession:
    service = ScraperService(db)
    return await service.start_scraping(params)


@router.get("/status", response_model=list[ScrapingStatus])
async def get_scraping_history(
    page: int = 1,
    page_size: int = 20,
    db: AsyncSession = Depends(get_db),
) -> list[ScrapingStatus]:
    service = ScraperService(db)
    return await service.get_history(page=page, page_size=page_size)


@router.get("/status/{session_id}", response_model=ScrapingStatus)
async def get_scraping_status(
    session_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> ScrapingStatus:
    service = ScraperService(db)
    status = await service.get_status(session_id)
    if not status:
        raise HTTPException(status_code=404, detail="Scraping session not found")
    return status


@router.websocket("/ws/scraper")
async def scraper_websocket(
    websocket: WebSocket,
    redis: Redis = Depends(get_redis),
) -> None:
    await websocket.accept()
    pubsub = redis.pubsub()
    await pubsub.subscribe("scraper:progress")

    try:
        async for message in pubsub.listen():
            if message["type"] == "message":
                data = json.loads(message["data"])
                await websocket.send_json(data)
    except WebSocketDisconnect:
        pass
    finally:
        await pubsub.unsubscribe("scraper:progress")
        await pubsub.aclose()
