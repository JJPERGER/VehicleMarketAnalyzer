-- =============================================================================
-- VehicleMarketAnalyzer - Database Schema (Reference DDL)
-- =============================================================================
-- This file serves as reference documentation for the full database schema.
-- Actual table creation and migrations are managed by Alembic.
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================================================
-- TABLES
-- =============================================================================

-- Locations table: geographic information for listings and sellers
CREATE TABLE locations (
    id              SERIAL PRIMARY KEY,
    city            VARCHAR(100),
    state           VARCHAR(50),
    zip_code        VARCHAR(10),
    latitude        NUMERIC(10, 7),
    longitude       NUMERIC(10, 7),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_locations_city_state_zip UNIQUE (city, state, zip_code)
);

COMMENT ON TABLE locations IS 'Geographic locations for listings and sellers';
COMMENT ON COLUMN locations.latitude IS 'Latitude coordinate with 7 decimal precision';
COMMENT ON COLUMN locations.longitude IS 'Longitude coordinate with 7 decimal precision';

CREATE INDEX ix_locations_state ON locations (state);
CREATE INDEX ix_locations_zip_code ON locations (zip_code);

-- Vehicles table: core vehicle specifications
CREATE TABLE vehicles (
    id              SERIAL PRIMARY KEY,
    make            VARCHAR(50) NOT NULL,
    model           VARCHAR(100) NOT NULL,
    year            SMALLINT NOT NULL,
    trim            VARCHAR(100),
    body_type       VARCHAR(50),
    engine          VARCHAR(100),
    cylinders       SMALLINT,
    transmission    VARCHAR(30),
    drivetrain      VARCHAR(10),
    mileage         INTEGER,
    condition       VARCHAR(30),
    ext_color       VARCHAR(50),
    int_color       VARCHAR(50),
    doors           SMALLINT,
    vin             VARCHAR(17) UNIQUE,
    title_type      VARCHAR(30),
    description     TEXT,
    description_tsv TSVECTOR,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_vehicles_drivetrain CHECK (drivetrain IN ('FWD', 'AWD', '4WD', 'RWD')),
    CONSTRAINT ck_vehicles_title_type CHECK (title_type IN ('clean', 'salvage', 'rebuilt', 'other'))
);

COMMENT ON TABLE vehicles IS 'Core vehicle specifications and attributes';
COMMENT ON COLUMN vehicles.vin IS 'Vehicle Identification Number (17 characters)';
COMMENT ON COLUMN vehicles.description_tsv IS 'Full-text search vector generated from description';

CREATE INDEX ix_vehicles_make ON vehicles (make);
CREATE INDEX ix_vehicles_model ON vehicles (model);
CREATE INDEX ix_vehicles_year ON vehicles (year);
CREATE INDEX ix_vehicles_mileage ON vehicles (mileage);
CREATE INDEX ix_vehicles_make_model_year ON vehicles (make, model, year);
CREATE INDEX ix_vehicles_description_tsv ON vehicles USING GIN (description_tsv);

-- Sellers table: dealer and private seller information
CREATE TABLE sellers (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(200),
    type            VARCHAR(20),
    location_id     INTEGER REFERENCES locations(id) ON DELETE SET NULL,
    phone           VARCHAR(20),
    external_id     VARCHAR(100) UNIQUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_sellers_type CHECK (type IN ('dealer', 'private'))
);

COMMENT ON TABLE sellers IS 'Vehicle sellers: dealers and private parties';

CREATE INDEX ix_sellers_type ON sellers (type);
CREATE INDEX ix_sellers_location_id ON sellers (location_id);

-- Listings table: individual vehicle listings from source sites
CREATE TABLE listings (
    id              SERIAL PRIMARY KEY,
    vehicle_id      INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    seller_id       INTEGER REFERENCES sellers(id) ON DELETE SET NULL,
    location_id     INTEGER REFERENCES locations(id) ON DELETE SET NULL,
    external_id     VARCHAR(100) NOT NULL UNIQUE,
    url             TEXT,
    price           NUMERIC(12, 2),
    published_at    TIMESTAMPTZ,
    last_seen_at    TIMESTAMPTZ,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    deleted_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE listings IS 'Individual vehicle listings scraped from source sites';
COMMENT ON COLUMN listings.external_id IS 'Unique identifier from the source website';
COMMENT ON COLUMN listings.is_active IS 'Whether the listing is currently live on the source site';

CREATE INDEX ix_listings_price ON listings (price);
CREATE INDEX ix_listings_published_at ON listings (published_at);
CREATE INDEX ix_listings_is_active ON listings (is_active);
CREATE INDEX ix_listings_vehicle_id ON listings (vehicle_id);
CREATE INDEX ix_listings_seller_id ON listings (seller_id);

-- Images table: listing photos
CREATE TABLE images (
    id              SERIAL PRIMARY KEY,
    listing_id      INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    url             TEXT NOT NULL,
    position        SMALLINT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE images IS 'Photos associated with vehicle listings';

CREATE INDEX ix_images_listing_id ON images (listing_id);

-- Price history table: track price changes over time
CREATE TABLE price_history (
    id              SERIAL PRIMARY KEY,
    listing_id      INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    price           NUMERIC(12, 2) NOT NULL,
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE price_history IS 'Historical price records for tracking price changes';

CREATE INDEX ix_price_history_listing_id ON price_history (listing_id);
CREATE INDEX ix_price_history_recorded_at ON price_history (recorded_at);

-- Features table: available vehicle features
CREATE TABLE features (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    category        VARCHAR(50),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE features IS 'Catalog of vehicle features (e.g., sunroof, leather seats)';

-- Vehicle-features junction table
CREATE TABLE vehicle_features (
    id              SERIAL PRIMARY KEY,
    vehicle_id      INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    feature_id      INTEGER NOT NULL REFERENCES features(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_vehicle_features UNIQUE (vehicle_id, feature_id)
);

COMMENT ON TABLE vehicle_features IS 'Many-to-many relationship between vehicles and features';

CREATE INDEX ix_vehicle_features_vehicle_id ON vehicle_features (vehicle_id);
CREATE INDEX ix_vehicle_features_feature_id ON vehicle_features (feature_id);

-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- Auto-update updated_at timestamp on row modification
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_vehicles
    BEFORE UPDATE ON vehicles
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_listings
    BEFORE UPDATE ON listings
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_sellers
    BEFORE UPDATE ON sellers
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_locations
    BEFORE UPDATE ON locations
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_images
    BEFORE UPDATE ON images
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_price_history
    BEFORE UPDATE ON price_history
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_features
    BEFORE UPDATE ON features
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE TRIGGER set_updated_at_vehicle_features
    BEFORE UPDATE ON vehicle_features
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- Auto-generate tsvector from description on insert/update
CREATE OR REPLACE FUNCTION trigger_vehicles_description_tsv()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.description IS NOT NULL THEN
        NEW.description_tsv = to_tsvector('english', NEW.description);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER vehicles_description_tsv_update
    BEFORE INSERT OR UPDATE OF description ON vehicles
    FOR EACH ROW EXECUTE FUNCTION trigger_vehicles_description_tsv();

-- =============================================================================
-- MATERIALIZED VIEWS
-- =============================================================================

-- Market statistics aggregated by make, model, year
CREATE MATERIALIZED VIEW mv_market_stats AS
SELECT
    v.make,
    v.model,
    v.year,
    COUNT(*)              AS listing_count,
    AVG(l.price)          AS avg_price,
    MIN(l.price)          AS min_price,
    MAX(l.price)          AS max_price,
    AVG(v.mileage)        AS avg_mileage
FROM vehicles v
JOIN listings l ON l.vehicle_id = v.id
WHERE l.is_active = TRUE
GROUP BY v.make, v.model, v.year
ORDER BY listing_count DESC;

CREATE UNIQUE INDEX ix_mv_market_stats ON mv_market_stats (make, model, year);

COMMENT ON MATERIALIZED VIEW mv_market_stats IS 'Aggregated market statistics per make/model/year';

-- Daily listing counts
CREATE MATERIALIZED VIEW mv_daily_listings AS
SELECT
    DATE(l.published_at)  AS day,
    COUNT(*)              AS listing_count
FROM listings l
WHERE l.published_at IS NOT NULL
GROUP BY DATE(l.published_at)
ORDER BY day DESC;

CREATE UNIQUE INDEX ix_mv_daily_listings ON mv_daily_listings (day);

COMMENT ON MATERIALIZED VIEW mv_daily_listings IS 'Number of new listings published per day';

-- Price statistics by location
CREATE MATERIALIZED VIEW mv_price_by_location AS
SELECT
    loc.state,
    loc.city,
    AVG(li.price)         AS avg_price,
    COUNT(*)              AS listing_count
FROM locations loc
JOIN listings li ON li.location_id = loc.id
WHERE li.is_active = TRUE
GROUP BY loc.state, loc.city
ORDER BY listing_count DESC;

CREATE UNIQUE INDEX ix_mv_price_by_location ON mv_price_by_location (state, city);

COMMENT ON MATERIALIZED VIEW mv_price_by_location IS 'Average price and listing count by location';

-- Seller type statistics
CREATE MATERIALIZED VIEW mv_seller_stats AS
SELECT
    s.type                AS seller_type,
    COUNT(*)              AS listing_count,
    AVG(li.price)         AS avg_price
FROM sellers s
JOIN listings li ON li.seller_id = s.id
WHERE li.is_active = TRUE
GROUP BY s.type
ORDER BY listing_count DESC;

CREATE UNIQUE INDEX ix_mv_seller_stats ON mv_seller_stats (seller_type);

COMMENT ON MATERIALIZED VIEW mv_seller_stats IS 'Listing counts and average prices by seller type';
