import pytest
from httpx import AsyncClient

from app.core.config import settings
from app.models.listing import Listing
from app.models.vehicle import Vehicle


@pytest.mark.asyncio
async def test_list_vehicles_empty(client: AsyncClient) -> None:
    response = await client.get(f"{settings.API_PREFIX}/vehicles")
    assert response.status_code == 200
    data = response.json()
    assert data["items"] == []
    assert data["total"] == 0
    assert data["page"] == 1


@pytest.mark.asyncio
async def test_list_vehicles_with_data(
    client: AsyncClient, sample_vehicle: Vehicle, sample_listing: Listing
) -> None:
    response = await client.get(f"{settings.API_PREFIX}/vehicles")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    assert len(data["items"]) == 1
    item = data["items"][0]
    assert item["make"] == "Toyota"
    assert item["model"] == "Camry"
    assert item["year"] == 2022


@pytest.mark.asyncio
async def test_get_vehicle_by_id(
    client: AsyncClient, sample_vehicle: Vehicle
) -> None:
    response = await client.get(
        f"{settings.API_PREFIX}/vehicles/{sample_vehicle.id}"
    )
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == sample_vehicle.id
    assert data["make"] == "Toyota"
    assert data["vin"] == "1HGBH41JXMN109186"


@pytest.mark.asyncio
async def test_get_vehicle_not_found(client: AsyncClient) -> None:
    response = await client.get(f"{settings.API_PREFIX}/vehicles/99999")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_filter_by_make(
    client: AsyncClient, sample_vehicle: Vehicle, sample_listing: Listing
) -> None:
    response = await client.get(
        f"{settings.API_PREFIX}/vehicles", params={"make": "Toyota"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1

    response = await client.get(
        f"{settings.API_PREFIX}/vehicles", params={"make": "Honda"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 0


@pytest.mark.asyncio
async def test_filter_by_year_range(
    client: AsyncClient, sample_vehicle: Vehicle, sample_listing: Listing
) -> None:
    response = await client.get(
        f"{settings.API_PREFIX}/vehicles",
        params={"year_min": 2020, "year_max": 2023},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1

    response = await client.get(
        f"{settings.API_PREFIX}/vehicles",
        params={"year_min": 2024},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 0


@pytest.mark.asyncio
async def test_vehicle_stats(
    client: AsyncClient, sample_vehicle: Vehicle, sample_listing: Listing
) -> None:
    response = await client.get(f"{settings.API_PREFIX}/vehicles/stats")
    assert response.status_code == 200
    data = response.json()
    assert data["total_vehicles"] >= 1
    assert data["total_listings"] >= 1


@pytest.mark.asyncio
async def test_pagination(
    client: AsyncClient, sample_vehicle: Vehicle, sample_listing: Listing
) -> None:
    response = await client.get(
        f"{settings.API_PREFIX}/vehicles",
        params={"page": 1, "page_size": 1},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["page"] == 1
    assert data["page_size"] == 1
