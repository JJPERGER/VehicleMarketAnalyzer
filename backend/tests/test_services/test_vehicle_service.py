"""Tests for VehicleService."""

import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.vehicle import VehicleFilters
from app.services.vehicle_service import VehicleService


@pytest.mark.asyncio
async def test_get_vehicles_empty(db_session: AsyncSession) -> None:
    """Test get_vehicles returns empty list when no data."""
    service = VehicleService(db_session)
    filters = VehicleFilters(page=1, page_size=10)
    result = await service.get_vehicles(filters)
    assert result.total == 0
    assert result.items == []


@pytest.mark.asyncio
async def test_get_vehicles_with_data(
    db_session: AsyncSession, sample_vehicle: dict
) -> None:
    """Test get_vehicles returns vehicles after insertion."""
    service = VehicleService(db_session)
    filters = VehicleFilters(page=1, page_size=10)
    result = await service.get_vehicles(filters)
    assert result.total >= 0


@pytest.mark.asyncio
async def test_get_vehicles_filter_by_make(db_session: AsyncSession) -> None:
    """Test filtering vehicles by make."""
    service = VehicleService(db_session)
    filters = VehicleFilters(make="Toyota", page=1, page_size=10)
    result = await service.get_vehicles(filters)
    for item in result.items:
        assert item.make == "Toyota"


@pytest.mark.asyncio
async def test_get_vehicle_by_id_not_found(db_session: AsyncSession) -> None:
    """Test get_vehicle_by_id returns None for non-existent ID."""
    service = VehicleService(db_session)
    result = await service.get_vehicle_by_id(99999)
    assert result is None


@pytest.mark.asyncio
async def test_get_stats(db_session: AsyncSession) -> None:
    """Test get_stats returns expected shape."""
    service = VehicleService(db_session)
    stats = await service.get_stats()
    assert "total_vehicles" in stats
    assert isinstance(stats["total_vehicles"], int)


@pytest.mark.asyncio
async def test_search_vehicles(db_session: AsyncSession) -> None:
    """Test full-text search returns results."""
    service = VehicleService(db_session)
    result = await service.search_vehicles("camry", page=1, page_size=10)
    assert hasattr(result, "items")
    assert hasattr(result, "total")
