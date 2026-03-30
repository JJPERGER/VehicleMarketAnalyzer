from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.image import Image
    from app.models.location import Location
    from app.models.price_history import PriceHistory
    from app.models.seller import Seller
    from app.models.vehicle import Vehicle


class Listing(TimestampMixin, Base):
    __tablename__ = "listings"

    vehicle_id: Mapped[int] = mapped_column(
        ForeignKey("vehicles.id", ondelete="CASCADE"), nullable=False
    )
    seller_id: Mapped[int | None] = mapped_column(
        ForeignKey("sellers.id", ondelete="SET NULL")
    )
    location_id: Mapped[int | None] = mapped_column(
        ForeignKey("locations.id", ondelete="SET NULL")
    )
    external_id: Mapped[str] = mapped_column(
        String(100), unique=True, nullable=False
    )
    url: Mapped[str | None] = mapped_column(Text)
    price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    published_at: Mapped[datetime | None] = mapped_column()
    last_seen_at: Mapped[datetime | None] = mapped_column()
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    deleted_at: Mapped[datetime | None] = mapped_column()

    # Relationships
    vehicle: Mapped["Vehicle"] = relationship(back_populates="listings")
    seller: Mapped["Seller | None"] = relationship(back_populates="listings")
    location: Mapped["Location | None"] = relationship(back_populates="listings")
    images: Mapped[list["Image"]] = relationship(
        back_populates="listing", lazy="selectin"
    )
    price_history: Mapped[list["PriceHistory"]] = relationship(
        back_populates="listing", lazy="selectin"
    )

    __table_args__ = (
        Index("ix_listings_price", "price"),
        Index("ix_listings_published_at", "published_at"),
        Index("ix_listings_is_active", "is_active"),
        Index("ix_listings_vehicle_id", "vehicle_id"),
        Index("ix_listings_seller_id", "seller_id"),
    )
