"""Prometheus metrics for the VehicleMarketAnalyzer API."""

import time
from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response
from prometheus_client import (
    Counter,
    Gauge,
    Histogram,
    generate_latest,
    CONTENT_TYPE_LATEST,
)

# Metrics
REQUEST_COUNT = Counter(
    "http_requests_total",
    "Total HTTP requests",
    ["method", "endpoint", "status_code"],
)

REQUEST_LATENCY = Histogram(
    "http_request_duration_seconds",
    "HTTP request latency in seconds",
    ["method", "endpoint"],
    buckets=[0.01, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0],
)

ACTIVE_SCRAPING_SESSIONS = Gauge(
    "scraping_sessions_active",
    "Number of active scraping sessions",
)

TOTAL_VEHICLES = Gauge(
    "vehicles_total",
    "Total number of vehicles in the database",
)

SCRAPING_ITEMS_TOTAL = Counter(
    "scraping_items_total",
    "Total items scraped",
    ["status"],  # new, updated, error
)


async def metrics_endpoint(request: Request) -> Response:
    """Prometheus metrics endpoint."""
    return Response(
        content=generate_latest(),
        media_type=CONTENT_TYPE_LATEST,
    )


def setup_metrics(app: FastAPI) -> None:
    """Add metrics middleware and endpoint to FastAPI app."""

    @app.middleware("http")
    async def metrics_middleware(
        request: Request,
        call_next: Callable[[Request], Awaitable[Response]],
    ) -> Response:
        start_time = time.perf_counter()
        response = await call_next(request)
        duration = time.perf_counter() - start_time

        endpoint = request.url.path
        if not endpoint.startswith("/metrics"):
            REQUEST_COUNT.labels(
                method=request.method,
                endpoint=endpoint,
                status_code=response.status_code,
            ).inc()
            REQUEST_LATENCY.labels(
                method=request.method,
                endpoint=endpoint,
            ).observe(duration)

        return response

    app.add_api_route("/metrics", metrics_endpoint, methods=["GET"], include_in_schema=False)
