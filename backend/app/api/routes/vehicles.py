from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.schemas.vehicle import VehicleFilters, VehicleList, VehicleRead
from app.services.vehicle_service import VehicleService

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


@router.get("/stats")
async def get_vehicle_stats(
    db: AsyncSession = Depends(get_db),
) -> dict:
    service = VehicleService(db)
    return await service.get_stats()


@router.get("/search", response_model=VehicleList)
async def search_vehicles(
    q: str = Query(..., min_length=1, description="Search query"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> VehicleList:
    service = VehicleService(db)
    return await service.search_vehicles(q, page, page_size)


@router.get("", response_model=VehicleList)
async def list_vehicles(
    make: str | None = Query(None),
    model: str | None = Query(None),
    year_min: int | None = Query(None),
    year_max: int | None = Query(None),
    price_min: Decimal | None = Query(None),
    price_max: Decimal | None = Query(None),
    mileage_min: int | None = Query(None),
    mileage_max: int | None = Query(None),
    drivetrain: Literal["FWD", "AWD", "4WD", "RWD"] | None = Query(None),
    transmission: str | None = Query(None),
    body_type: str | None = Query(None),
    condition: str | None = Query(None),
    title_type: Literal["clean", "salvage", "rebuilt", "other"] | None = Query(None),
    ext_color: str | None = Query(None),
    sort_by: str = Query("created_at"),
    sort_order: Literal["asc", "desc"] = Query("desc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> VehicleList:
    filters = VehicleFilters(
        make=make,
        model=model,
        year_min=year_min,
        year_max=year_max,
        price_min=price_min,
        price_max=price_max,
        mileage_min=mileage_min,
        mileage_max=mileage_max,
        drivetrain=drivetrain,
        transmission=transmission,
        body_type=body_type,
        condition=condition,
        title_type=title_type,
        ext_color=ext_color,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    service = VehicleService(db)
    return await service.get_vehicles(filters)


@router.get("/{vehicle_id}", response_model=VehicleRead)
async def get_vehicle(
    vehicle_id: int,
    db: AsyncSession = Depends(get_db),
) -> VehicleRead:
    service = VehicleService(db)
    vehicle = await service.get_vehicle_by_id(vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return VehicleRead.model_validate(vehicle)
