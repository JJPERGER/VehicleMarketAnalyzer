"""Data pipeline for processing and persisting scraped vehicle data."""

import os
import sys
from datetime import datetime
from decimal import Decimal, InvalidOperation
from typing import Any

from loguru import logger
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

# Add backend to path for model imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "backend"))

from app.models.image import Image  # noqa: E402
from app.models.listing import Listing  # noqa: E402
from app.models.location import Location  # noqa: E402
from app.models.seller import Seller  # noqa: E402
from app.models.price_history import PriceHistory  # noqa: E402
from app.models.vehicle import Vehicle  # noqa: E402


DATABASE_URL: str = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://vmuser:changeme@localhost:5432/vehicle_market",
)


class DataPipeline:
    """Processes, validates, and upserts scraped vehicle data into the database."""

    VALID_DRIVETRAINS: set[str] = {"FWD", "AWD", "4WD", "RWD"}
    VALID_TITLE_TYPES: set[str] = {"clean", "salvage", "rebuilt", "other"}
    VALID_SELLER_TYPES: set[str] = {"dealer", "private"}

    TRANSMISSION_MAP: dict[str, str] = {
        "auto": "Automatic",
        "automatic": "Automatic",
        "manual": "Manual",
        "stick": "Manual",
        "cvt": "CVT",
        "continuously variable": "CVT",
        "dual-clutch": "Dual-Clutch",
        "dct": "Dual-Clutch",
        "automated manual": "Automated Manual",
    }

    COLOR_MAP: dict[str, str] = {
        "blk": "Black",
        "wht": "White",
        "slvr": "Silver",
        "gry": "Gray",
        "grey": "Gray",
        "blu": "Blue",
        "red": "Red",
        "grn": "Green",
        "brn": "Brown",
        "gld": "Gold",
        "beige": "Beige",
        "tan": "Tan",
        "org": "Orange",
        "orange": "Orange",
        "ylw": "Yellow",
        "yellow": "Yellow",
        "purple": "Purple",
        "maroon": "Maroon",
    }

    def __init__(self, database_url: str | None = None) -> None:
        url: str = database_url or DATABASE_URL
        self._engine = create_async_engine(url, echo=False, pool_size=5, max_overflow=5)
        self._session_factory: async_sessionmaker[AsyncSession] = async_sessionmaker(
            self._engine, class_=AsyncSession, expire_on_commit=False
        )
        self._processed_count: int = 0
        self._error_count: int = 0

    @property
    def processed_count(self) -> int:
        return self._processed_count

    @property
    def error_count(self) -> int:
        return self._error_count

    def _clean_string(self, value: Any, max_length: int | None = None) -> str | None:
        """Clean and optionally truncate a string value."""
        if value is None:
            return None
        text: str = str(value).strip()
        if not text:
            return None
        if max_length:
            text = text[:max_length]
        return text

    def _clean_price(self, value: Any) -> Decimal | None:
        """Convert price value to Decimal."""
        if value is None:
            return None
        try:
            price = Decimal(str(value))
            if price < 0 or price > 10_000_000:
                return None
            return price
        except (InvalidOperation, ValueError):
            return None

    def _clean_mileage(self, value: Any) -> int | None:
        """Validate and clean mileage."""
        if value is None:
            return None
        try:
            mileage: int = int(value)
            if mileage < 0 or mileage > 1_000_000:
                return None
            return mileage
        except (ValueError, TypeError):
            return None

    def _normalize_transmission(self, value: Any) -> str | None:
        """Normalize transmission value to standard form."""
        if value is None:
            return None
        text = str(value).strip().lower()
        if not text:
            return None
        return self.TRANSMISSION_MAP.get(text, str(value).strip().title())

    def _normalize_color(self, value: Any) -> str | None:
        """Normalize color value to standard form."""
        if value is None:
            return None
        text = str(value).strip()
        if not text:
            return None
        normalized = self.COLOR_MAP.get(text.lower())
        if normalized:
            return normalized
        return text.title()

    def _clean_year(self, value: Any) -> int | None:
        """Validate year."""
        if value is None:
            return None
        try:
            year: int = int(value)
            if 1900 <= year <= 2030:
                return year
            return None
        except (ValueError, TypeError):
            return None

    def _validate_item(self, item: dict[str, Any]) -> dict[str, Any] | None:
        """Validate and clean a vehicle data dictionary."""
        make: str | None = self._clean_string(item.get("make"), 50)
        model: str | None = self._clean_string(item.get("model"), 100)
        year: int | None = self._clean_year(item.get("year"))
        external_id: str | None = self._clean_string(item.get("external_id"), 100)

        if not all([make, model, year, external_id]):
            logger.warning(
                f"Skipping item: missing required fields "
                f"(make={make}, model={model}, year={year}, external_id={external_id})"
            )
            return None

        drivetrain: str | None = self._clean_string(item.get("drivetrain"), 10)
        if drivetrain and drivetrain.upper() not in self.VALID_DRIVETRAINS:
            drivetrain = None
        elif drivetrain:
            drivetrain = drivetrain.upper()

        title_type: str | None = self._clean_string(item.get("title_type"), 30)
        if title_type and title_type.lower() not in self.VALID_TITLE_TYPES:
            title_type = None
        elif title_type:
            title_type = title_type.lower()

        seller_type: str | None = self._clean_string(item.get("seller_type"), 20)
        if seller_type and seller_type.lower() not in self.VALID_SELLER_TYPES:
            seller_type = None
        elif seller_type:
            seller_type = seller_type.lower()

        return {
            "external_id": external_id,
            "url": self._clean_string(item.get("url")),
            "make": make,
            "model": model,
            "year": year,
            "trim": self._clean_string(item.get("trim"), 100),
            "body_type": self._clean_string(item.get("body_type"), 50),
            "engine": self._clean_string(item.get("engine"), 100),
            "cylinders": item.get("cylinders"),
            "transmission": self._normalize_transmission(item.get("transmission")),
            "drivetrain": drivetrain,
            "mileage": self._clean_mileage(item.get("mileage")),
            "condition": self._clean_string(item.get("condition"), 30),
            "ext_color": self._normalize_color(item.get("ext_color")),
            "int_color": self._normalize_color(item.get("int_color")),
            "doors": item.get("doors"),
            "vin": self._clean_string(item.get("vin"), 17),
            "title_type": title_type,
            "description": self._clean_string(item.get("description")),
            "price": self._clean_price(item.get("price")),
            "city": self._clean_string(item.get("city"), 100),
            "state": self._clean_string(item.get("state"), 50),
            "zip_code": self._clean_string(item.get("zip_code"), 10),
            "seller_name": self._clean_string(item.get("seller_name"), 200),
            "seller_type": seller_type,
            "seller_phone": self._clean_string(item.get("seller_phone"), 20),
            "seller_external_id": self._clean_string(item.get("seller_external_id"), 100),
            "images": item.get("images", []),
        }

    async def _get_or_create_location(
        self, session: AsyncSession, city: str | None, state: str | None, zip_code: str | None
    ) -> Location | None:
        """Find or create a location record."""
        if not city and not state:
            return None

        result = await session.execute(
            select(Location).where(
                Location.city == city,
                Location.state == state,
                Location.zip_code == zip_code,
            )
        )
        location: Location | None = result.scalar_one_or_none()

        if not location:
            location = Location(city=city, state=state, zip_code=zip_code)
            session.add(location)
            await session.flush()

        return location

    async def _get_or_create_seller(
        self,
        session: AsyncSession,
        name: str | None,
        seller_type: str | None,
        phone: str | None,
        external_id: str | None,
        location: Location | None,
    ) -> Seller | None:
        """Find or create a seller record."""
        if not name and not external_id:
            return None

        if external_id:
            result = await session.execute(
                select(Seller).where(Seller.external_id == external_id)
            )
            seller: Seller | None = result.scalar_one_or_none()
            if seller:
                return seller

        seller = Seller(
            name=name,
            type=seller_type,
            phone=phone,
            external_id=external_id,
            location_id=location.id if location else None,
        )
        session.add(seller)
        await session.flush()
        return seller

    async def _upsert_vehicle(
        self, session: AsyncSession, data: dict[str, Any]
    ) -> Vehicle:
        """Find by VIN or create a new vehicle record."""
        vehicle: Vehicle | None = None
        if data.get("vin"):
            result = await session.execute(
                select(Vehicle).where(Vehicle.vin == data["vin"])
            )
            vehicle = result.scalar_one_or_none()

        if vehicle:
            # Update existing vehicle
            for field in [
                "make", "model", "year", "trim", "body_type", "engine",
                "cylinders", "transmission", "drivetrain", "mileage",
                "condition", "ext_color", "int_color", "doors", "title_type",
                "description",
            ]:
                new_val = data.get(field)
                if new_val is not None:
                    setattr(vehicle, field, new_val)
        else:
            vehicle = Vehicle(
                make=data["make"],
                model=data["model"],
                year=data["year"],
                trim=data.get("trim"),
                body_type=data.get("body_type"),
                engine=data.get("engine"),
                cylinders=data.get("cylinders"),
                transmission=data.get("transmission"),
                drivetrain=data.get("drivetrain"),
                mileage=data.get("mileage"),
                condition=data.get("condition"),
                ext_color=data.get("ext_color"),
                int_color=data.get("int_color"),
                doors=data.get("doors"),
                vin=data.get("vin"),
                title_type=data.get("title_type"),
                description=data.get("description"),
            )
            session.add(vehicle)
            await session.flush()

        return vehicle

    async def process_item(self, raw_item: dict[str, Any]) -> str | None:
        """
        Process a single scraped vehicle item: clean, validate, and upsert.

        Args:
            raw_item: Raw scraped vehicle data dictionary.

        Returns:
            "new" if a new listing was created, "updated" if an existing listing
            was updated, or None if processing failed.
        """
        item: dict[str, Any] | None = self._validate_item(raw_item)
        if item is None:
            self._error_count += 1
            return None

        try:
            status: str = "new"
            async with self._session_factory() as session:
                async with session.begin():
                    # Location
                    location: Location | None = await self._get_or_create_location(
                        session, item["city"], item["state"], item["zip_code"]
                    )

                    # Seller
                    seller: Seller | None = await self._get_or_create_seller(
                        session,
                        item["seller_name"],
                        item["seller_type"],
                        item["seller_phone"],
                        item["seller_external_id"],
                        location,
                    )

                    # Vehicle
                    vehicle: Vehicle = await self._upsert_vehicle(session, item)

                    # Listing (upsert by external_id)
                    result = await session.execute(
                        select(Listing).where(Listing.external_id == item["external_id"])
                    )
                    listing: Listing | None = result.scalar_one_or_none()

                    now: datetime = datetime.utcnow()

                    if listing:
                        status = "updated"
                        # Track price changes
                        old_price = listing.price
                        new_price = item["price"]
                        if old_price != new_price and new_price is not None:
                            price_record = PriceHistory(
                                listing_id=listing.id,
                                old_price=old_price,
                                new_price=new_price,
                                changed_at=now,
                            )
                            session.add(price_record)

                        listing.price = new_price
                        listing.last_seen_at = now
                        listing.is_active = True
                        listing.vehicle_id = vehicle.id
                        if seller:
                            listing.seller_id = seller.id
                        if location:
                            listing.location_id = location.id
                    else:
                        listing = Listing(
                            vehicle_id=vehicle.id,
                            seller_id=seller.id if seller else None,
                            location_id=location.id if location else None,
                            external_id=item["external_id"],
                            url=item["url"],
                            price=item["price"],
                            published_at=now,
                            last_seen_at=now,
                            is_active=True,
                        )
                        session.add(listing)
                        await session.flush()

                        # Record initial price in history
                        if item["price"] is not None:
                            price_record = PriceHistory(
                                listing_id=listing.id,
                                old_price=None,
                                new_price=item["price"],
                                changed_at=now,
                            )
                            session.add(price_record)

                    # Images
                    images: list[str] = item.get("images", [])
                    if images and listing.id:
                        for pos, img_url in enumerate(images, start=1):
                            image = Image(
                                listing_id=listing.id,
                                url=img_url,
                                position=pos,
                            )
                            session.add(image)

            self._processed_count += 1
            logger.debug(f"Processed ({status}): {item['make']} {item['model']} ({item['external_id']})")
            return status

        except Exception as e:
            self._error_count += 1
            logger.error(f"Failed to process item {item.get('external_id')}: {e}")
            return None

    async def close(self) -> None:
        """Dispose of the database engine."""
        await self._engine.dispose()
        logger.info(
            f"Pipeline closed. Processed: {self._processed_count}, Errors: {self._error_count}"
        )
