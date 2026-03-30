import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.scraping_log import ScrapingLog
from app.schemas.scraper import ScrapingSession, ScrapingStatus, ScrapingStart
from app.tasks.scraping_tasks import run_scraping


class ScraperService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def start_scraping(self, params: ScrapingStart) -> ScrapingSession:
        session_id = uuid.uuid4()

        log = ScrapingLog(
            session_id=session_id,
            status="running",
        )
        self.db.add(log)
        await self.db.commit()
        await self.db.refresh(log)

        task = run_scraping.delay(
            session_id=str(session_id),
            max_pages=params.max_pages,
            filters=params.filters,
        )

        return ScrapingSession(
            session_id=session_id,
            task_id=task.id,
            status="running",
            message="Scraping task started successfully",
        )

    async def get_status(self, session_id: uuid.UUID) -> ScrapingStatus | None:
        query = select(ScrapingLog).where(ScrapingLog.session_id == session_id)
        result = await self.db.execute(query)
        log = result.scalar_one_or_none()

        if not log:
            return None

        return ScrapingStatus(
            session_id=log.session_id,
            status=log.status,
            pages_scraped=log.pages_scraped,
            items_found=log.items_found,
            items_new=log.items_new,
            items_updated=log.items_updated,
            errors=log.errors,
            started_at=log.started_at,
            finished_at=log.finished_at,
            error_log=log.error_log,
            checkpoint=log.checkpoint,
        )

    async def get_history(
        self, page: int = 1, page_size: int = 20
    ) -> list[ScrapingStatus]:
        query = (
            select(ScrapingLog)
            .order_by(ScrapingLog.started_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        result = await self.db.execute(query)
        logs = result.scalars().all()

        return [
            ScrapingStatus(
                session_id=log.session_id,
                status=log.status,
                pages_scraped=log.pages_scraped,
                items_found=log.items_found,
                items_new=log.items_new,
                items_updated=log.items_updated,
                errors=log.errors,
                started_at=log.started_at,
                finished_at=log.finished_at,
                error_log=log.error_log,
                checkpoint=log.checkpoint,
            )
            for log in logs
        ]
