from decimal import Decimal

from sqlalchemy import func, select, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.listing import Listing
from app.models.vehicle import Vehicle
from app.schemas.vehicle import VehicleFilters, VehicleList, VehicleRead


class VehicleService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_vehicles(self, filters: VehicleFilters) -> VehicleList:
        query = select(Vehicle).options(
            selectinload(Vehicle.listings),
            selectinload(Vehicle.vehicle_features),
        )

        query = self._apply_filters(query, filters)

        # Count total
        count_query = select(func.count()).select_from(
            self._apply_filters(select(Vehicle.id), filters).subquery()
        )
        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        # Sorting
        sort_column = getattr(Vehicle, filters.sort_by, Vehicle.created_at)
        if filters.sort_order == "desc":
            query = query.order_by(sort_column.desc())
        else:
            query = query.order_by(sort_column.asc())

        # Pagination
        offset = (filters.page - 1) * filters.page_size
        query = query.offset(offset).limit(filters.page_size)

        result = await self.db.execute(query)
        vehicles = result.scalars().unique().all()

        pages = (total + filters.page_size - 1) // filters.page_size if total > 0 else 0

        return VehicleList(
            items=[VehicleRead.model_validate(v) for v in vehicles],
            total=total,
            page=filters.page,
            page_size=filters.page_size,
            pages=pages,
        )

    async def get_vehicle_by_id(self, vehicle_id: int) -> Vehicle | None:
        query = (
            select(Vehicle)
            .options(
                selectinload(Vehicle.listings),
                selectinload(Vehicle.vehicle_features),
            )
            .where(Vehicle.id == vehicle_id)
        )
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def search_vehicles(
        self, query_text: str, page: int = 1, page_size: int = 20
    ) -> VehicleList:
        ts_query = func.plainto_tsquery("english", query_text)

        query = (
            select(Vehicle)
            .options(
                selectinload(Vehicle.listings),
                selectinload(Vehicle.vehicle_features),
            )
            .where(Vehicle.description_tsv.op("@@")(ts_query))
            .order_by(
                func.ts_rank(Vehicle.description_tsv, ts_query).desc()
            )
        )

        count_query = select(func.count()).select_from(
            select(Vehicle.id)
            .where(Vehicle.description_tsv.op("@@")(ts_query))
            .subquery()
        )
        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)

        result = await self.db.execute(query)
        vehicles = result.scalars().unique().all()

        pages = (total + page_size - 1) // page_size if total > 0 else 0

        return VehicleList(
            items=[VehicleRead.model_validate(v) for v in vehicles],
            total=total,
            page=page,
            page_size=page_size,
            pages=pages,
        )

    async def get_stats(self) -> dict:
        result = await self.db.execute(
            select(
                func.count(Vehicle.id).label("total_vehicles"),
                func.count(func.distinct(Vehicle.make)).label("total_makes"),
                func.count(func.distinct(Vehicle.model)).label("total_models"),
                func.avg(Vehicle.mileage).label("avg_mileage"),
            )
        )
        row = result.one()

        listing_result = await self.db.execute(
            select(
                func.count(Listing.id).label("total_listings"),
                func.count(Listing.id).filter(Listing.is_active.is_(True)).label("active_listings"),
                func.avg(Listing.price).label("avg_price"),
                func.min(Listing.price).label("min_price"),
                func.max(Listing.price).label("max_price"),
            )
        )
        listing_row = listing_result.one()

        return {
            "total_vehicles": row.total_vehicles,
            "total_makes": row.total_makes,
            "total_models": row.total_models,
            "avg_mileage": int(row.avg_mileage) if row.avg_mileage else None,
            "total_listings": listing_row.total_listings,
            "active_listings": listing_row.active_listings,
            "avg_price": round(Decimal(str(listing_row.avg_price)), 2) if listing_row.avg_price else None,
            "min_price": listing_row.min_price,
            "max_price": listing_row.max_price,
        }

    def _apply_filters(self, query, filters: VehicleFilters):
        if filters.make:
            query = query.where(Vehicle.make.ilike(f"%{filters.make}%"))
        if filters.model:
            query = query.where(Vehicle.model.ilike(f"%{filters.model}%"))
        if filters.year_min:
            query = query.where(Vehicle.year >= filters.year_min)
        if filters.year_max:
            query = query.where(Vehicle.year <= filters.year_max)
        if filters.mileage_min:
            query = query.where(Vehicle.mileage >= filters.mileage_min)
        if filters.mileage_max:
            query = query.where(Vehicle.mileage <= filters.mileage_max)
        if filters.drivetrain:
            query = query.where(Vehicle.drivetrain == filters.drivetrain)
        if filters.transmission:
            query = query.where(Vehicle.transmission.ilike(f"%{filters.transmission}%"))
        if filters.body_type:
            query = query.where(Vehicle.body_type.ilike(f"%{filters.body_type}%"))
        if filters.condition:
            query = query.where(Vehicle.condition == filters.condition)
        if filters.title_type:
            query = query.where(Vehicle.title_type == filters.title_type)
        if filters.ext_color:
            query = query.where(Vehicle.ext_color.ilike(f"%{filters.ext_color}%"))
        if filters.price_min is not None or filters.price_max is not None:
            query = query.join(Listing, Listing.vehicle_id == Vehicle.id, isouter=True)
            if filters.price_min is not None:
                query = query.where(Listing.price >= filters.price_min)
            if filters.price_max is not None:
                query = query.where(Listing.price <= filters.price_max)
        return query
