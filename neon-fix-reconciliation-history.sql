-- Fix: Allow multiple reconciliations for same client+period
-- Current: period_data has UNIQUE constraint on (client_id, period)
-- New: Add reconciliation_id to track multiple reconciliations

-- Step 1: Add reconciliation_id column
ALTER TABLE period_data 
ADD COLUMN IF NOT EXISTS reconciliation_id UUID DEFAULT gen_random_uuid();

-- Step 2: Drop the old unique constraint (if exists)
ALTER TABLE period_data 
DROP CONSTRAINT IF EXISTS period_data_client_id_period_key;

-- Step 3: Add new unique constraint on (client_id, period, reconciliation_id)
ALTER TABLE period_data 
ADD CONSTRAINT period_data_unique_reconciliation 
UNIQUE (client_id, period, reconciliation_id);

-- Step 4: Add index for faster history queries
CREATE INDEX IF NOT EXISTS idx_period_data_history 
ON period_data(client_id, period, created_at DESC);

-- Step 5: Add reconciliation_date column for better tracking
ALTER TABLE period_data 
ADD COLUMN IF NOT EXISTS reconciliation_date TIMESTAMP DEFAULT NOW();

-- Now each reconciliation will be a separate row!
