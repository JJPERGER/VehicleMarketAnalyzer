from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.schemas.analytics import GeoDistribution, PriceAnalysis, PriceTrend
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/price", response_model=PriceAnalysis)
async def get_price_analysis(
    make: str = Query(..., description="Vehicle make"),
    model: str | None = Query(None, description="Vehicle model"),
    year: int | None = Query(None, description="Vehicle year"),
    db: AsyncSession = Depends(get_db),
) -> PriceAnalysis:
    service = AnalyticsService(db)
    return await service.price_analysis(make=make, model=model, year=year)


@router.get("/market", response_model=PriceTrend)
async def get_market_trends(
    make: str = Query(..., description="Vehicle make"),
    model: str | None = Query(None, description="Vehicle model"),
    days: int = Query(90, ge=1, le=365, description="Number of days to analyze"),
    db: AsyncSession = Depends(get_db),
) -> PriceTrend:
    service = AnalyticsService(db)
    return await service.market_trends(make=make, model=model, days=days)


@router.get("/heatmap", response_model=GeoDistribution)
async def get_geo_heatmap(
    make: str | None = Query(None, description="Filter by make"),
    model: str | None = Query(None, description="Filter by model"),
    db: AsyncSession = Depends(get_db),
) -> GeoDistribution:
    service = AnalyticsService(db)
    return await service.geo_heatmap(make=make, model=model)
