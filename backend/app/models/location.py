from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import Index, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.listing import Listing
    from app.models.seller import Seller


class Location(TimestampMixin, Base):
    __tablename__ = "locations"

    city: Mapped[str | None] = mapped_column(String(100))
    state: Mapped[str | None] = mapped_column(String(50))
    zip_code: Mapped[str | None] = mapped_column(String(10))
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7))

    # Relationships
    listings: Mapped[list["Listing"]] = relationship(back_populates="location")
    sellers: Mapped[list["Seller"]] = relationship(back_populates="location")

    __table_args__ = (
        UniqueConstraint("city", "state", "zip_code", name="uq_locations_city_state_zip"),
        Index("ix_locations_state", "state"),
        Index("ix_locations_zip_code", "zip_code"),
    )
