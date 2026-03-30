from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class ScrapingStart(BaseModel):
    max_pages: int = Field(50, ge=1, le=500)
    filters: dict | None = None


class ScrapingStatus(BaseModel):
    session_id: UUID
    status: str
    pages_scraped: int = 0
    items_found: int = 0
    items_new: int = 0
    items_updated: int = 0
    errors: int = 0
    started_at: datetime
    finished_at: datetime | None = None
    error_log: dict | None = None
    checkpoint: dict | None = None


class ScrapingSession(BaseModel):
    session_id: UUID
    task_id: str
    status: str
    message: str
