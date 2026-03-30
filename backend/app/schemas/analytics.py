from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class MarketStats(BaseModel):
    total_listings: int
    active_listings: int
    avg_price: Decimal | None
    median_price: Decimal | None
    avg_mileage: int | None
    total_makes: int
    total_models: int
    newest_listing: datetime | None
    oldest_listing: datetime | None


class PriceAnalysis(BaseModel):
    make: str
    model: str | None = None
    year: int | None = None
    avg_price: Decimal
    min_price: Decimal
    max_price: Decimal
    median_price: Decimal | None = None
    count: int
    price_per_mile: Decimal | None = None
    std_deviation: Decimal | None = None


class PriceTrendPoint(BaseModel):
    date: datetime
    avg_price: Decimal
    count: int


class PriceTrend(BaseModel):
    make: str
    model: str | None = None
    data_points: list[PriceTrendPoint]


class GeoPoint(BaseModel):
    latitude: Decimal
    longitude: Decimal
    city: str | None = None
    state: str | None = None
    count: int
    avg_price: Decimal | None = None


class GeoDistribution(BaseModel):
    points: list[GeoPoint]
    total: int
