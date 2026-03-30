-- =============================================================================
-- VehicleMarketAnalyzer - Materialized Views
-- =============================================================================
-- Run: psql -U vmuser -d vehicle_market -f views.sql
-- Refresh: REFRESH MATERIALIZED VIEW CONCURRENTLY <view_name>;
-- =============================================================================

-- Drop existing views if they exist
DROP MATERIALIZED VIEW IF EXISTS mv_market_stats CASCADE;
DROP MATERIALIZED VIEW IF EXISTS mv_daily_listings CASCADE;
DROP MATERIALIZED VIEW IF EXISTS mv_price_by_location CASCADE;
DROP MATERIALIZED VIEW IF EXISTS mv_seller_stats CASCADE;

-- =============================================================================
-- mv_market_stats: Aggregated market statistics by make, model, year
-- =============================================================================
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

-- =============================================================================
-- mv_daily_listings: Count of new listings published per day
-- =============================================================================
CREATE MATERIALIZED VIEW mv_daily_listings AS
SELECT
    DATE(l.published_at)  AS day,
    COUNT(*)              AS listing_count
FROM listings l
WHERE l.published_at IS NOT NULL
GROUP BY DATE(l.published_at)
ORDER BY day DESC;

CREATE UNIQUE INDEX ix_mv_daily_listings ON mv_daily_listings (day);

-- =============================================================================
-- mv_price_by_location: Average price and volume by state/city
-- =============================================================================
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

-- =============================================================================
-- mv_seller_stats: Listing counts and average prices by seller type
-- =============================================================================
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
