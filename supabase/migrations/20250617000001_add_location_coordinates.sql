-- Add latitude and longitude columns to donations and campaigns tables

ALTER TABLE donations
ADD COLUMN IF NOT EXISTS latitude double precision,
ADD COLUMN IF NOT EXISTS longitude double precision;

ALTER TABLE campaigns
ADD COLUMN IF NOT EXISTS latitude double precision,
ADD COLUMN IF NOT EXISTS longitude double precision;
