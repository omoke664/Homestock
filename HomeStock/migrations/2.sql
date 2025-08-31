
-- Add missing fields to items table for AI duration tracking
ALTER TABLE items ADD COLUMN expected_duration_days INTEGER;
ALTER TABLE items ADD COLUMN actual_durations TEXT; -- JSON array of durations
ALTER TABLE items ADD COLUMN barcode TEXT;
ALTER TABLE items ADD COLUMN tags TEXT; -- JSON array of tags
ALTER TABLE items ADD COLUMN notes TEXT;

-- Add missing fields to bills table for recurrence and visibility
ALTER TABLE bills ADD COLUMN recurrence TEXT DEFAULT 'monthly'; -- monthly, weekly, custom
ALTER TABLE bills ADD COLUMN visibility TEXT DEFAULT 'shared'; -- private, shared
ALTER TABLE bills ADD COLUMN payment_reference TEXT;

-- Update suggestions table to match specification
ALTER TABLE suggestions ADD COLUMN reviewed_by INTEGER; -- admin who reviewed
ALTER TABLE suggestions ADD COLUMN date_reviewed DATETIME;

-- Add settings table for user preferences
CREATE TABLE user_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  sms_sync_enabled BOOLEAN DEFAULT 0,
  notifications_low_stock BOOLEAN DEFAULT 1,
  notifications_bills BOOLEAN DEFAULT 1,
  notifications_suggestions BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
