"""Tests for analytics API endpoints."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_price_analysis(client: AsyncClient) -> None:
    """Test GET /analytics/price returns price analysis data."""
    response = await client.get("/api/v1/analytics/price")
    assert response.status_code == 200
    data = response.json()
    assert "by_make" in data or isinstance(data, dict)


@pytest.mark.asyncio
async def test_price_analysis_with_filters(client: AsyncClient) -> None:
    """Test GET /analytics/price with make/model filters."""
    response = await client.get("/api/v1/analytics/price", params={"make": "Toyota"})
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_market_trends(client: AsyncClient) -> None:
    """Test GET /analytics/market returns market trend data."""
    response = await client.get("/api/v1/analytics/market")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, dict)


@pytest.mark.asyncio
async def test_market_trends_with_period(client: AsyncClient) -> None:
    """Test GET /analytics/market with period parameter."""
    response = await client.get("/api/v1/analytics/market", params={"period": "30d"})
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_heatmap(client: AsyncClient) -> None:
    """Test GET /analytics/heatmap returns geo data."""
    response = await client.get("/api/v1/analytics/heatmap")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, (dict, list))


@pytest.mark.asyncio
async def test_health_endpoint(client: AsyncClient) -> None:
    """Test GET /health returns healthy status."""
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
