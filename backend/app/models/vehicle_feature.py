from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Index, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.vehicle import Vehicle


class VehicleFeature(TimestampMixin, Base):
    __tablename__ = "vehicle_features"

    vehicle_id: Mapped[int] = mapped_column(
        ForeignKey("vehicles.id", ondelete="CASCADE"), nullable=False
    )
    feature: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str | None] = mapped_column(String(50))

    # Relationships
    vehicle: Mapped["Vehicle"] = relationship(back_populates="vehicle_features")

    __table_args__ = (
        UniqueConstraint("vehicle_id", "feature", name="uq_vehicle_features_vid_feature"),
        Index("ix_vehicle_features_vehicle_id", "vehicle_id"),
    )
