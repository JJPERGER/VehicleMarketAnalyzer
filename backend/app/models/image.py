from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Index, SmallInteger, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.listing import Listing


class Image(TimestampMixin, Base):
    __tablename__ = "images"

    listing_id: Mapped[int] = mapped_column(
        ForeignKey("listings.id", ondelete="CASCADE"), nullable=False
    )
    url: Mapped[str] = mapped_column(Text, nullable=False)
    position: Mapped[int | None] = mapped_column(SmallInteger)

    # Relationships
    listing: Mapped["Listing"] = relationship(back_populates="images")

    __table_args__ = (
        Index("ix_images_listing_id", "listing_id"),
    )
