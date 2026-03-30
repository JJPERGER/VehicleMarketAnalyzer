"""
Seed script to populate the database with 50 realistic sample vehicles and listings.

Usage:
    python -m database.seeds.seed_vehicles
"""

import os
import random
import sys
from datetime import datetime, timedelta
from decimal import Decimal

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

# Adjust path so we can import from backend
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "backend"))

from app.core.database import Base  # noqa: E402
from app.models.image import Image  # noqa: E402
from app.models.listing import Listing  # noqa: E402
from app.models.location import Location  # noqa: E402
from app.models.seller import Seller  # noqa: E402
from app.models.vehicle import Vehicle  # noqa: E402

DATABASE_URL_SYNC: str = os.getenv(
    "DATABASE_URL_SYNC",
    "postgresql://vmuser:changeme@localhost:5432/vehicle_market",
)

# Realistic vehicle data
VEHICLES_DATA: list[dict] = [
    {"make": "Ford", "model": "F-150", "body_type": "Truck", "min_price": 28000, "max_price": 72000},
    {"make": "Ford", "model": "Mustang", "body_type": "Coupe", "min_price": 27000, "max_price": 58000},
    {"make": "Ford", "model": "Explorer", "body_type": "SUV", "min_price": 33000, "max_price": 60000},
    {"make": "Ford", "model": "Escape", "body_type": "SUV", "min_price": 22000, "max_price": 40000},
    {"make": "Toyota", "model": "Camry", "body_type": "Sedan", "min_price": 22000, "max_price": 38000},
    {"make": "Toyota", "model": "RAV4", "body_type": "SUV", "min_price": 28000, "max_price": 42000},
    {"make": "Toyota", "model": "Tacoma", "body_type": "Truck", "min_price": 30000, "max_price": 52000},
    {"make": "Toyota", "model": "Corolla", "body_type": "Sedan", "min_price": 18000, "max_price": 30000},
    {"make": "Honda", "model": "Civic", "body_type": "Sedan", "min_price": 20000, "max_price": 32000},
    {"make": "Honda", "model": "Accord", "body_type": "Sedan", "min_price": 24000, "max_price": 40000},
    {"make": "Honda", "model": "CR-V", "body_type": "SUV", "min_price": 28000, "max_price": 42000},
    {"make": "Honda", "model": "Pilot", "body_type": "SUV", "min_price": 35000, "max_price": 55000},
    {"make": "Chevrolet", "model": "Silverado 1500", "body_type": "Truck", "min_price": 30000, "max_price": 70000},
    {"make": "Chevrolet", "model": "Equinox", "body_type": "SUV", "min_price": 22000, "max_price": 38000},
    {"make": "Chevrolet", "model": "Malibu", "body_type": "Sedan", "min_price": 20000, "max_price": 32000},
    {"make": "Chevrolet", "model": "Tahoe", "body_type": "SUV", "min_price": 50000, "max_price": 85000},
    {"make": "Nissan", "model": "Altima", "body_type": "Sedan", "min_price": 20000, "max_price": 34000},
    {"make": "Nissan", "model": "Rogue", "body_type": "SUV", "min_price": 26000, "max_price": 40000},
    {"make": "Hyundai", "model": "Tucson", "body_type": "SUV", "min_price": 25000, "max_price": 40000},
    {"make": "Hyundai", "model": "Sonata", "body_type": "Sedan", "min_price": 22000, "max_price": 36000},
    {"make": "Kia", "model": "Telluride", "body_type": "SUV", "min_price": 36000, "max_price": 55000},
    {"make": "Kia", "model": "Sorento", "body_type": "SUV", "min_price": 30000, "max_price": 48000},
    {"make": "Subaru", "model": "Outback", "body_type": "Wagon", "min_price": 28000, "max_price": 42000},
    {"make": "Subaru", "model": "Forester", "body_type": "SUV", "min_price": 26000, "max_price": 40000},
    {"make": "BMW", "model": "3 Series", "body_type": "Sedan", "min_price": 35000, "max_price": 60000},
    {"make": "BMW", "model": "X5", "body_type": "SUV", "min_price": 55000, "max_price": 85000},
    {"make": "Mercedes-Benz", "model": "C-Class", "body_type": "Sedan", "min_price": 38000, "max_price": 62000},
    {"make": "Mercedes-Benz", "model": "GLE", "body_type": "SUV", "min_price": 55000, "max_price": 90000},
    {"make": "Audi", "model": "A4", "body_type": "Sedan", "min_price": 36000, "max_price": 55000},
    {"make": "Audi", "model": "Q5", "body_type": "SUV", "min_price": 42000, "max_price": 62000},
    {"make": "Tesla", "model": "Model 3", "body_type": "Sedan", "min_price": 35000, "max_price": 55000},
    {"make": "Tesla", "model": "Model Y", "body_type": "SUV", "min_price": 42000, "max_price": 65000},
    {"make": "Jeep", "model": "Wrangler", "body_type": "SUV", "min_price": 32000, "max_price": 60000},
    {"make": "Jeep", "model": "Grand Cherokee", "body_type": "SUV", "min_price": 35000, "max_price": 65000},
    {"make": "Ram", "model": "1500", "body_type": "Truck", "min_price": 32000, "max_price": 72000},
    {"make": "GMC", "model": "Sierra 1500", "body_type": "Truck", "min_price": 34000, "max_price": 74000},
    {"make": "Volkswagen", "model": "Jetta", "body_type": "Sedan", "min_price": 19000, "max_price": 32000},
    {"make": "Volkswagen", "model": "Tiguan", "body_type": "SUV", "min_price": 26000, "max_price": 42000},
    {"make": "Mazda", "model": "CX-5", "body_type": "SUV", "min_price": 26000, "max_price": 42000},
    {"make": "Mazda", "model": "Mazda3", "body_type": "Sedan", "min_price": 21000, "max_price": 34000},
    {"make": "Lexus", "model": "RX 350", "body_type": "SUV", "min_price": 45000, "max_price": 65000},
    {"make": "Lexus", "model": "ES 350", "body_type": "Sedan", "min_price": 40000, "max_price": 55000},
    {"make": "Volvo", "model": "XC90", "body_type": "SUV", "min_price": 50000, "max_price": 75000},
    {"make": "Dodge", "model": "Charger", "body_type": "Sedan", "min_price": 30000, "max_price": 55000},
    {"make": "Dodge", "model": "Durango", "body_type": "SUV", "min_price": 36000, "max_price": 62000},
    {"make": "Buick", "model": "Enclave", "body_type": "SUV", "min_price": 40000, "max_price": 58000},
    {"make": "Cadillac", "model": "Escalade", "body_type": "SUV", "min_price": 75000, "max_price": 110000},
    {"make": "Acura", "model": "MDX", "body_type": "SUV", "min_price": 42000, "max_price": 62000},
    {"make": "Infiniti", "model": "QX60", "body_type": "SUV", "min_price": 40000, "max_price": 58000},
    {"make": "Porsche", "model": "Cayenne", "body_type": "SUV", "min_price": 70000, "max_price": 120000},
]

TRIMS: dict[str, list[str]] = {
    "Ford F-150": ["XL", "XLT", "Lariat", "King Ranch", "Platinum"],
    "Toyota Camry": ["LE", "SE", "XSE", "XLE", "TRD"],
    "Honda Civic": ["LX", "Sport", "EX", "Touring"],
    "default": ["Base", "Sport", "Premium", "Limited"],
}

TRANSMISSIONS: list[str] = ["Automatic", "Manual", "CVT"]
DRIVETRAINS: list[str] = ["FWD", "AWD", "4WD", "RWD"]
CONDITIONS: list[str] = ["Excellent", "Good", "Fair"]
TITLE_TYPES: list[str] = ["clean", "clean", "clean", "clean", "salvage", "rebuilt"]
EXT_COLORS: list[str] = [
    "White", "Black", "Silver", "Gray", "Red", "Blue",
    "Green", "Brown", "Gold", "Orange", "Burgundy",
]
INT_COLORS: list[str] = ["Black", "Gray", "Tan", "Brown", "Beige", "White"]
ENGINES: list[str] = [
    "2.0L I4", "2.5L I4", "3.5L V6", "3.6L V6", "5.0L V8",
    "2.0L Turbo I4", "3.0L Turbo V6", "Electric", "2.4L I4",
]

UTAH_CITIES: list[dict[str, str]] = [
    {"city": "Salt Lake City", "state": "UT", "zip": "84101"},
    {"city": "Provo", "state": "UT", "zip": "84601"},
    {"city": "Ogden", "state": "UT", "zip": "84401"},
    {"city": "Orem", "state": "UT", "zip": "84057"},
    {"city": "Sandy", "state": "UT", "zip": "84070"},
    {"city": "West Jordan", "state": "UT", "zip": "84088"},
    {"city": "Layton", "state": "UT", "zip": "84041"},
    {"city": "Lehi", "state": "UT", "zip": "84043"},
    {"city": "St. George", "state": "UT", "zip": "84770"},
    {"city": "Logan", "state": "UT", "zip": "84321"},
    {"city": "Draper", "state": "UT", "zip": "84020"},
    {"city": "Murray", "state": "UT", "zip": "84107"},
]

DEALER_NAMES: list[str] = [
    "Larry H. Miller Auto", "Ken Garff Auto Group", "Tim Dahle Auto",
    "Mark Miller Toyota", "Young Automotive Group", "Murdock Auto Group",
    "Doug Smith Autoplex", "Brent Brown Toyota", "LHM Chevrolet",
    "Karl Malone Auto", "Stockton Auto Sales", "Valley Auto Group",
]


def generate_vin() -> str:
    """Generate a random 17-character VIN-like string."""
    chars: str = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789"
    return "".join(random.choice(chars) for _ in range(17))


def seed_database() -> None:
    """Insert 50 sample vehicles with associated data into the database."""
    engine = create_engine(DATABASE_URL_SYNC, echo=False)
    Base.metadata.create_all(engine)
    SessionLocal: sessionmaker[Session] = sessionmaker(bind=engine)
    session: Session = SessionLocal()

    try:
        # Create locations
        locations: list[Location] = []
        for loc_data in UTAH_CITIES:
            loc = Location(
                city=loc_data["city"],
                state=loc_data["state"],
                zip_code=loc_data["zip"],
                latitude=Decimal(str(round(random.uniform(37.0, 42.0), 7))),
                longitude=Decimal(str(round(random.uniform(-114.0, -109.0), 7))),
            )
            locations.append(loc)
        session.add_all(locations)
        session.flush()

        # Create sellers
        sellers: list[Seller] = []
        for i, name in enumerate(DEALER_NAMES):
            seller = Seller(
                name=name,
                type="dealer" if i < 9 else "private",
                location_id=random.choice(locations).id,
                phone=f"801-{random.randint(200, 999)}-{random.randint(1000, 9999)}",
                external_id=f"seller-{i + 1:04d}",
            )
            sellers.append(seller)
        session.add_all(sellers)
        session.flush()

        # Create vehicles and listings
        now: datetime = datetime.utcnow()
        for i, vdata in enumerate(VEHICLES_DATA):
            year: int = random.randint(2018, 2025)
            key: str = f"{vdata['make']} {vdata['model']}"
            trim_options: list[str] = TRIMS.get(key, TRIMS["default"])

            engine_choice: str = "Electric" if vdata["make"] == "Tesla" else random.choice(ENGINES)
            cylinders: int | None = None if engine_choice == "Electric" else int(engine_choice[0])
            transmission: str = "Automatic" if vdata["make"] == "Tesla" else random.choice(TRANSMISSIONS)

            vehicle = Vehicle(
                make=vdata["make"],
                model=vdata["model"],
                year=year,
                trim=random.choice(trim_options),
                body_type=vdata["body_type"],
                engine=engine_choice,
                cylinders=cylinders,
                transmission=transmission,
                drivetrain=random.choice(DRIVETRAINS),
                mileage=random.randint(500, 150000),
                condition=random.choice(CONDITIONS),
                ext_color=random.choice(EXT_COLORS),
                int_color=random.choice(INT_COLORS),
                doors=4 if vdata["body_type"] != "Coupe" else 2,
                vin=generate_vin(),
                title_type=random.choice(TITLE_TYPES),
                description=(
                    f"{year} {vdata['make']} {vdata['model']} in great condition. "
                    f"Well maintained with full service records. "
                    f"Features include {random.choice(['backup camera', 'heated seats', 'sunroof'])}, "
                    f"{random.choice(['Apple CarPlay', 'Android Auto', 'premium audio'])}, and "
                    f"{random.choice(['blind spot monitoring', 'lane departure warning', 'adaptive cruise control'])}."
                ),
            )
            session.add(vehicle)
            session.flush()

            # Price based on year and mileage
            base_price: float = random.uniform(vdata["min_price"], vdata["max_price"])
            year_factor: float = 1.0 - (2025 - year) * 0.06
            price: Decimal = Decimal(str(round(base_price * max(year_factor, 0.5), 2)))

            published: datetime = now - timedelta(days=random.randint(1, 90))
            location: Location = random.choice(locations)
            seller: Seller = random.choice(sellers)

            listing = Listing(
                vehicle_id=vehicle.id,
                seller_id=seller.id,
                location_id=location.id,
                external_id=f"ksl-{random.randint(100000, 999999)}-{i}",
                url=f"https://cars.ksl.com/listing/{random.randint(1000000, 9999999)}",
                price=price,
                published_at=published,
                last_seen_at=now - timedelta(hours=random.randint(0, 48)),
                is_active=random.random() > 0.15,
            )
            session.add(listing)
            session.flush()

            # Add images
            num_images: int = random.randint(3, 10)
            for pos in range(num_images):
                img = Image(
                    listing_id=listing.id,
                    url=f"https://cars.ksl.com/images/{listing.external_id}/{pos + 1}.jpg",
                    position=pos + 1,
                )
                session.add(img)

        session.commit()
        print(f"Successfully seeded {len(VEHICLES_DATA)} vehicles with listings.")

    except Exception as e:
        session.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        session.close()


if __name__ == "__main__":
    seed_database()
