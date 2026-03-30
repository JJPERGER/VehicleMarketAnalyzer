from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.listing import Listing
from app.models.location import Location
from app.models.price_history import PriceHistory
from app.models.vehicle import Vehicle
from app.schemas.analytics import (
    GeoDistribution,
    GeoPoint,
    MarketStats,
    PriceAnalysis,
    PriceTrend,
    PriceTrendPoint,
)


class AnalyticsService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def price_analysis(
        self,
        make: str,
        model: str | None = None,
        year: int | None = None,
    ) -> PriceAnalysis:
        query = (
            select(
                func.avg(Listing.price).label("avg_price"),
                func.min(Listing.price).label("min_price"),
                func.max(Listing.price).label("max_price"),
                func.count(Listing.id).label("count"),
                func.stddev(Listing.price).label("std_deviation"),
            )
            .join(Vehicle, Vehicle.id == Listing.vehicle_id)
            .where(Vehicle.make.ilike(make))
            .where(Listing.is_active.is_(True))
            .where(Listing.price.isnot(None))
        )

        if model:
            query = query.where(Vehicle.model.ilike(model))
        if year:
            query = query.where(Vehicle.year == year)

        result = await self.db.execute(query)
        row = result.one()

        # Calculate median
        median_query = (
            select(Listing.price)
            .join(Vehicle, Vehicle.id == Listing.vehicle_id)
            .where(Vehicle.make.ilike(make))
            .where(Listing.is_active.is_(True))
            .where(Listing.price.isnot(None))
        )
        if model:
            median_query = median_query.where(Vehicle.model.ilike(model))
        if year:
            median_query = median_query.where(Vehicle.year == year)
        median_query = median_query.order_by(Listing.price)

        median_result = await self.db.execute(median_query)
        prices = [r for r in median_result.scalars().all()]
        median_price = prices[len(prices) // 2] if prices else None

        # Price per mile
        mileage_query = (
            select(func.avg(Vehicle.mileage))
            .join(Listing, Listing.vehicle_id == Vehicle.id)
            .where(Vehicle.make.ilike(make))
            .where(Listing.is_active.is_(True))
            .where(Vehicle.mileage.isnot(None))
            .where(Vehicle.mileage > 0)
        )
        if model:
            mileage_query = mileage_query.where(Vehicle.model.ilike(model))
        if year:
            mileage_query = mileage_query.where(Vehicle.year == year)

        mileage_result = await self.db.execute(mileage_query)
        avg_mileage = mileage_result.scalar()

        price_per_mile = None
        if avg_mileage and row.avg_price:
            price_per_mile = round(Decimal(str(row.avg_price)) / Decimal(str(avg_mileage)), 4)

        return PriceAnalysis(
            make=make,
            model=model,
            year=year,
            avg_price=round(Decimal(str(row.avg_price)), 2) if row.avg_price else Decimal("0"),
            min_price=Decimal(str(row.min_price)) if row.min_price else Decimal("0"),
            max_price=Decimal(str(row.max_price)) if row.max_price else Decimal("0"),
            median_price=median_price,
            count=row.count or 0,
            price_per_mile=price_per_mile,
            std_deviation=round(Decimal(str(row.std_deviation)), 2) if row.std_deviation else None,
        )

    async def market_trends(
        self,
        make: str,
        model: str | None = None,
        days: int = 90,
    ) -> PriceTrend:
        query = (
            select(
                func.date_trunc("day", PriceHistory.changed_at).label("date"),
                func.avg(PriceHistory.new_price).label("avg_price"),
                func.count(PriceHistory.id).label("count"),
            )
            .join(Listing, Listing.id == PriceHistory.listing_id)
            .join(Vehicle, Vehicle.id == Listing.vehicle_id)
            .where(Vehicle.make.ilike(make))
            .where(
                PriceHistory.changed_at >= func.now() - func.cast(
                    f"{days} days", type_=func.text("interval")
                )
            )
        )

        if model:
            query = query.where(Vehicle.model.ilike(model))

        query = query.group_by(
            func.date_trunc("day", PriceHistory.changed_at)
        ).order_by(func.date_trunc("day", PriceHistory.changed_at))

        result = await self.db.execute(query)
        rows = result.all()

        data_points = [
            PriceTrendPoint(
                date=row.date,
                avg_price=round(Decimal(str(row.avg_price)), 2),
                count=row.count,
            )
            for row in rows
        ]

        return PriceTrend(
            make=make,
            model=model,
            data_points=data_points,
        )

    async def geo_heatmap(
        self,
        make: str | None = None,
        model: str | None = None,
    ) -> GeoDistribution:
        query = (
            select(
                Location.latitude,
                Location.longitude,
                Location.city,
                Location.state,
                func.count(Listing.id).label("count"),
                func.avg(Listing.price).label("avg_price"),
            )
            .join(Listing, Listing.location_id == Location.id)
            .join(Vehicle, Vehicle.id == Listing.vehicle_id)
            .where(Location.latitude.isnot(None))
            .where(Location.longitude.isnot(None))
            .where(Listing.is_active.is_(True))
        )

        if make:
            query = query.where(Vehicle.make.ilike(make))
        if model:
            query = query.where(Vehicle.model.ilike(model))

        query = query.group_by(
            Location.latitude,
            Location.longitude,
            Location.city,
            Location.state,
        )

        result = await self.db.execute(query)
        rows = result.all()

        points = [
            GeoPoint(
                latitude=row.latitude,
                longitude=row.longitude,
                city=row.city,
                state=row.state,
                count=row.count,
                avg_price=round(Decimal(str(row.avg_price)), 2) if row.avg_price else None,
            )
            for row in rows
        ]

        return GeoDistribution(
            points=points,
            total=sum(p.count for p in points),
        )
