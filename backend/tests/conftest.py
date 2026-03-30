import asyncio
from collections.abc import AsyncGenerator
from decimal import Decimal

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.api.deps import get_db
from app.core.database import Base
from app.main import app
from app.models.listing import Listing
from app.models.location import Location
from app.models.seller import Seller
from app.models.vehicle import Vehicle

TEST_DATABASE_URL = "sqlite+aiosqlite:///./test.db"

test_engine = create_async_engine(TEST_DATABASE_URL, echo=False)
test_session_factory = async_sessionmaker(
    test_engine, class_=AsyncSession, expire_on_commit=False
)


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture(autouse=True)
async def setup_database():
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
    async with test_session_factory() as session:
        try:
            yield session
        finally:
            await session.close()


app.dependency_overrides[get_db] = override_get_db


@pytest_asyncio.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    async with test_session_factory() as session:
        yield session


@pytest_asyncio.fixture
async def client() -> AsyncGenerator[AsyncClient, None]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest_asyncio.fixture
async def sample_location(db_session: AsyncSession) -> Location:
    location = Location(
        city="Salt Lake City",
        state="Utah",
        zip_code="84101",
        latitude=Decimal("40.7607793"),
        longitude=Decimal("-111.8910474"),
    )
    db_session.add(location)
    await db_session.commit()
    await db_session.refresh(location)
    return location


@pytest_asyncio.fixture
async def sample_seller(
    db_session: AsyncSession, sample_location: Location
) -> Seller:
    seller = Seller(
        name="Test Dealer",
        type="dealer",
        location_id=sample_location.id,
        phone="801-555-1234",
        external_id="seller-001",
    )
    db_session.add(seller)
    await db_session.commit()
    await db_session.refresh(seller)
    return seller


@pytest_asyncio.fixture
async def sample_vehicle(db_session: AsyncSession) -> Vehicle:
    vehicle = Vehicle(
        make="Toyota",
        model="Camry",
        year=2022,
        trim="SE",
        body_type="Sedan",
        engine="2.5L I4",
        cylinders=4,
        transmission="Automatic",
        drivetrain="FWD",
        mileage=25000,
        condition="Used",
        ext_color="White",
        int_color="Black",
        doors=4,
        vin="1HGBH41JXMN109186",
        title_type="clean",
        description="Well maintained Toyota Camry SE",
    )
    db_session.add(vehicle)
    await db_session.commit()
    await db_session.refresh(vehicle)
    return vehicle


@pytest_asyncio.fixture
async def sample_listing(
    db_session: AsyncSession,
    sample_vehicle: Vehicle,
    sample_seller: Seller,
    sample_location: Location,
) -> Listing:
    listing = Listing(
        vehicle_id=sample_vehicle.id,
        seller_id=sample_seller.id,
        location_id=sample_location.id,
        external_id="ksl-12345",
        url="https://cars.ksl.com/listing/12345",
        price=Decimal("28500.00"),
        is_active=True,
    )
    db_session.add(listing)
    await db_session.commit()
    await db_session.refresh(listing)
    return listing
