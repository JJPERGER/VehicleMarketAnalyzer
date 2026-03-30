from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    Index,
    SmallInteger,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import TSVECTOR
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin

if TYPE_CHECKING:
    from app.models.listing import Listing
    from app.models.vehicle_feature import VehicleFeature


class Vehicle(TimestampMixin, Base):
    __tablename__ = "vehicles"

    make: Mapped[str] = mapped_column(String(50), nullable=False)
    model: Mapped[str] = mapped_column(String(100), nullable=False)
    year: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    trim: Mapped[str | None] = mapped_column(String(100))
    body_type: Mapped[str | None] = mapped_column(String(50))
    engine: Mapped[str | None] = mapped_column(String(100))
    cylinders: Mapped[int | None] = mapped_column(SmallInteger)
    transmission: Mapped[str | None] = mapped_column(String(30))
    drivetrain: Mapped[str | None] = mapped_column(String(10))
    mileage: Mapped[int | None] = mapped_column()
    condition: Mapped[str | None] = mapped_column(String(30))
    ext_color: Mapped[str | None] = mapped_column(String(50))
    int_color: Mapped[str | None] = mapped_column(String(50))
    doors: Mapped[int | None] = mapped_column(SmallInteger)
    vin: Mapped[str | None] = mapped_column(String(17), unique=True)
    title_type: Mapped[str | None] = mapped_column(String(30))
    description: Mapped[str | None] = mapped_column(Text)
    description_tsv: Mapped[str | None] = mapped_column(TSVECTOR)

    # Relationships
    listings: Mapped[list["Listing"]] = relationship(
        back_populates="vehicle", lazy="selectin"
    )
    vehicle_features: Mapped[list["VehicleFeature"]] = relationship(
        back_populates="vehicle", lazy="selectin"
    )

    __table_args__ = (
        CheckConstraint(
            "drivetrain IN ('FWD', 'AWD', '4WD', 'RWD')",
            name="ck_vehicles_drivetrain",
        ),
        CheckConstraint(
            "title_type IN ('clean', 'salvage', 'rebuilt', 'other')",
            name="ck_vehicles_title_type",
        ),
        Index("ix_vehicles_make", "make"),
        Index("ix_vehicles_model", "model"),
        Index("ix_vehicles_year", "year"),
        Index("ix_vehicles_mileage", "mileage"),
        Index("ix_vehicles_make_model_year", "make", "model", "year"),
        Index(
            "ix_vehicles_description_tsv",
            "description_tsv",
            postgresql_using="gin",
        ),
    )
