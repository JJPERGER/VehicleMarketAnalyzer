import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, Integer, String, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import TimestampMixin


class ScrapingLog(TimestampMixin, Base):
    __tablename__ = "scraping_logs"

    session_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), unique=True, default=uuid.uuid4, nullable=False
    )
    started_at: Mapped[datetime] = mapped_column(
        server_default=func.now(), nullable=False
    )
    finished_at: Mapped[datetime | None] = mapped_column()
    status: Mapped[str] = mapped_column(
        String(20), default="running", server_default="running"
    )
    pages_scraped: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    items_found: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    items_new: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    items_updated: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    errors: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    error_log: Mapped[dict | None] = mapped_column(JSONB)
    checkpoint: Mapped[dict | None] = mapped_column(JSONB)

    __table_args__ = (
        CheckConstraint(
            "status IN ('running', 'completed', 'failed', 'interrupted')",
            name="ck_scraping_logs_status",
        ),
    )
