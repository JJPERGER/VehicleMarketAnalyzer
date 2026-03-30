from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ImageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    url: str
    position: int | None = None


class ListingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    external_id: str
    url: str | None = None
    price: Decimal | None = None
    published_at: datetime | None = None
    last_seen_at: datetime | None = None
    is_active: bool = True
    images: list[ImageRead] = []


class VehicleFeatureRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    feature: str
    category: str | None = None


class VehicleBase(BaseModel):
    make: str = Field(..., max_length=50)
    model: str = Field(..., max_length=100)
    year: int = Field(..., ge=1900, le=2100)
    trim: str | None = Field(None, max_length=100)
    body_type: str | None = Field(None, max_length=50)
    engine: str | None = Field(None, max_length=100)
    cylinders: int | None = None
    transmission: str | None = Field(None, max_length=30)
    drivetrain: Literal["FWD", "AWD", "4WD", "RWD"] | None = None
    mileage: int | None = None
    condition: str | None = Field(None, max_length=30)
    ext_color: str | None = Field(None, max_length=50)
    int_color: str | None = Field(None, max_length=50)
    doors: int | None = None
    vin: str | None = Field(None, max_length=17)
    title_type: Literal["clean", "salvage", "rebuilt", "other"] | None = None
    description: str | None = None


class VehicleCreate(VehicleBase):
    pass


class VehicleRead(VehicleBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    listings: list[ListingRead] = []
    vehicle_features: list[VehicleFeatureRead] = []


class VehicleList(BaseModel):
    items: list[VehicleRead]
    total: int
    page: int
    page_size: int
    pages: int


class VehicleFilters(BaseModel):
    make: str | None = None
    model: str | None = None
    year_min: int | None = None
    year_max: int | None = None
    price_min: Decimal | None = None
    price_max: Decimal | None = None
    mileage_min: int | None = None
    mileage_max: int | None = None
    drivetrain: Literal["FWD", "AWD", "4WD", "RWD"] | None = None
    transmission: str | None = None
    body_type: str | None = None
    condition: str | None = None
    title_type: Literal["clean", "salvage", "rebuilt", "other"] | None = None
    ext_color: str | None = None
    sort_by: str = "created_at"
    sort_order: Literal["asc", "desc"] = "desc"
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)
