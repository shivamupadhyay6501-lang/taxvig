-- Add R2 URL columns to period_data table
ALTER TABLE period_data 
ADD COLUMN IF NOT EXISTS tally_data_url TEXT,
ADD COLUMN IF NOT EXISTS govt_data_2b_url TEXT;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_period_data_urls ON period_data(client_id, period);
