from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, ForeignKey, Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.listing import Listing
    from app.models.location import Location


class Seller(TimestampMixin, Base):
    __tablename__ = "sellers"

    name: Mapped[str | None] = mapped_column(String(200))
    type: Mapped[str | None] = mapped_column(String(20))
    location_id: Mapped[int | None] = mapped_column(
        ForeignKey("locations.id", ondelete="SET NULL")
    )
    phone: Mapped[str | None] = mapped_column(String(20))
    external_id: Mapped[str | None] = mapped_column(String(100), unique=True)

    # Relationships
    location: Mapped["Location | None"] = relationship(back_populates="sellers")
    listings: Mapped[list["Listing"]] = relationship(back_populates="seller")

    __table_args__ = (
        CheckConstraint(
            "type IN ('dealer', 'private')",
            name="ck_sellers_type",
        ),
        Index("ix_sellers_type", "type"),
        Index("ix_sellers_location_id", "location_id"),
    )
