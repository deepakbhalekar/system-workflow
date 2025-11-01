-- Enable PostGIS for geospatial functions (required for the bonus feature)
CREATE EXTENSION IF NOT EXISTS postgis;

-- Table to store static District information and Hindi names
CREATE TABLE IF NOT EXISTS districts (
    district_id SERIAL PRIMARY KEY,
    district_name_en VARCHAR(100) NOT NULL UNIQUE,
    district_name_hi VARCHAR(100) NOT NULL,
    state_name_en VARCHAR(100) NOT NULL,
    -- Geography column for location lookup (Bonus Feature)
    geom GEOMETRY(MultiPolygon, 4326) -- Stores the boundary polygon for the district
);
COMMENT ON TABLE districts IS 'Static information for all districts, including Hindi names and GIS boundaries.';

-- Table for monthly MGNREGA performance data (The core table)
CREATE TABLE IF NOT EXISTS mgnrega_performance (
    performance_id SERIAL PRIMARY KEY,
    district_id INTEGER NOT NULL REFERENCES districts(district_id),
    -- Data Point
    month_year DATE NOT NULL, -- Stored as the 1st day of the month (e.g., '2025-10-01')
    -- Key Performance Indicators (Pre-calculated by the ingestor)
    person_days_generated BIGINT NOT NULL, -- Raw number
    percent_target_met NUMERIC(5, 2) NOT NULL, -- KPI: % of annual target achieved
    wage_timeliness_percent NUMERIC(5, 2) NOT NULL, -- KPI: % payments made within 15 days
    avg_wage_paid NUMERIC(10, 2) NOT NULL,
    avg_state_wage NUMERIC(10, 2) NOT NULL,
    -- System/Audit
    ingestion_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
COMMENT ON TABLE mgnrega_performance IS 'Monthly, pre-calculated performance metrics for districts.';

-- Optimization: Index on district and month for fast lookups (crucial for history/trends)
CREATE UNIQUE INDEX idx_unique_performance ON mgnrega_performance (district_id, month_year);