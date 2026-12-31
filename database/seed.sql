-- ============================================================================
-- Smart City Management System - Optional Manual Seed Reference
-- Note: The Spring Boot DataInitializer automatically seeds rich initial data
-- on first startup when the database is empty (with proper BCrypt hashes).
-- Run this script ONLY if you want to inspect the table structure with SQL.
-- ============================================================================

USE smart_city_db;

INSERT IGNORE INTO departments (name, code, description, contact_email, contact_phone, active) VALUES
('Water Supply & Sanitation', 'WTR', 'Manages municipal drinking water pipelines, pressure monitoring, and supply quality.', 'water@smartcity.gov', '+1-555-0101', TRUE),
('Power & Electricity', 'ELC', 'Handles street power grids, outages, transformer maintenance, and public lighting.', 'power@smartcity.gov', '+1-555-0102', TRUE),
('Roads & Infrastructure', 'RDS', 'Oversees road resurfacing, pothole repairs, bridges, and sidewalk safety.', 'roads@smartcity.gov', '+1-555-0103', TRUE),
('Waste Management', 'WST', 'Coordinates daily garbage collection, recycling drives, and civic cleanliness.', 'waste@smartcity.gov', '+1-555-0104', TRUE),
('Stormwater & Drainage', 'DRN', 'Maintains underground storm drains, flood prevention, and sewage clearance.', 'drainage@smartcity.gov', '+1-555-0105', TRUE),
('Public Safety & Security', 'SAF', 'Ensures neighborhood lighting, emergency dispatch coordination, and civic safety.', 'safety@smartcity.gov', '+1-555-0106', TRUE);
