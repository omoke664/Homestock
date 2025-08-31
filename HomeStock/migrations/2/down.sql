
-- Remove added fields from items table
ALTER TABLE items DROP COLUMN expected_duration_days;
ALTER TABLE items DROP COLUMN actual_durations;
ALTER TABLE items DROP COLUMN barcode;
ALTER TABLE items DROP COLUMN tags;
ALTER TABLE items DROP COLUMN notes;

-- Remove added fields from bills table
ALTER TABLE bills DROP COLUMN recurrence;
ALTER TABLE bills DROP COLUMN visibility;
ALTER TABLE bills DROP COLUMN payment_reference;

-- Remove added fields from suggestions table
ALTER TABLE suggestions DROP COLUMN reviewed_by;
ALTER TABLE suggestions DROP COLUMN date_reviewed;

-- Drop settings table
DROP TABLE user_settings;
