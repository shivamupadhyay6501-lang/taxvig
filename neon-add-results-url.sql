-- Add results_url column to period_data table
-- Run this in Neon SQL Editor

ALTER TABLE period_data ADD COLUMN IF NOT EXISTS results_url TEXT;
