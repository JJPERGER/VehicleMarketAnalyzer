import json
import uuid
from datetime import datetime, timezone

import redis
from loguru import logger
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.models.scraping_log import ScrapingLog
from app.tasks.celery_app import celery_app

# Synchronous engine for Celery tasks (Celery workers are sync)
sync_engine = create_engine(
    settings.DATABASE_URL.replace("postgresql+asyncpg", "postgresql+psycopg2"),
    pool_size=5,
    max_overflow=2,
)
SyncSessionFactory = sessionmaker(bind=sync_engine)

# Synchronous Redis for publishing progress
sync_redis = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)


def publish_progress(session_id: str, data: dict) -> None:
    payload = {"session_id": session_id, **data}
    sync_redis.publish("scraper:progress", json.dumps(payload, default=str))


@celery_app.task(bind=True, name="app.tasks.scraping_tasks.run_scraping")
def run_scraping(
    self,
    session_id: str,
    max_pages: int = 50,
    filters: dict | None = None,
) -> dict:
    logger.info(f"Starting scraping session {session_id}, max_pages={max_pages}")

    session = SyncSessionFactory()
    try:
        log = session.query(ScrapingLog).filter(
            ScrapingLog.session_id == uuid.UUID(session_id)
        ).one()

        publish_progress(session_id, {"status": "running", "pages_scraped": 0})

        pages_scraped = 0
        items_found = 0
        items_new = 0
        items_updated = 0
        errors = 0
        error_log_entries: list[dict] = []

        for page_num in range(1, max_pages + 1):
            try:
                logger.info(f"Scraping page {page_num}/{max_pages}")

                # Scraper logic would be called here:
                # page_results = scraper.scrape_page(page_num, filters)
                # For each result, upsert vehicle + listing records

                pages_scraped += 1

                log.pages_scraped = pages_scraped
                log.items_found = items_found
                log.items_new = items_new
                log.items_updated = items_updated
                log.errors = errors
                log.checkpoint = {"last_page": page_num}
                session.commit()

                publish_progress(session_id, {
                    "status": "running",
                    "pages_scraped": pages_scraped,
                    "items_found": items_found,
                    "items_new": items_new,
                    "items_updated": items_updated,
                    "errors": errors,
                })

            except Exception as exc:
                errors += 1
                error_log_entries.append({
                    "page": page_num,
                    "error": str(exc),
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                })
                logger.error(f"Error on page {page_num}: {exc}")

        log.status = "completed"
        log.finished_at = datetime.now(timezone.utc)
        log.error_log = {"errors": error_log_entries} if error_log_entries else None
        session.commit()

        publish_progress(session_id, {
            "status": "completed",
            "pages_scraped": pages_scraped,
            "items_found": items_found,
            "items_new": items_new,
            "items_updated": items_updated,
            "errors": errors,
        })

        logger.info(f"Scraping session {session_id} completed")

        return {
            "session_id": session_id,
            "status": "completed",
            "pages_scraped": pages_scraped,
            "items_found": items_found,
            "items_new": items_new,
            "items_updated": items_updated,
            "errors": errors,
        }

    except Exception as exc:
        logger.error(f"Scraping session {session_id} failed: {exc}")

        try:
            log.status = "failed"
            log.finished_at = datetime.now(timezone.utc)
            log.error_log = {"fatal_error": str(exc)}
            session.commit()
        except Exception:
            session.rollback()

        publish_progress(session_id, {"status": "failed", "error": str(exc)})
        raise

    finally:
        session.close()
