-- Add subscription fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS subscription_plan VARCHAR(20) DEFAULT 'free_beta',
ADD COLUMN IF NOT EXISTS subscription_status VARCHAR(20) DEFAULT 'active',
ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMP DEFAULT (NOW() + INTERVAL '30 days'),
ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMP DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS max_gstins INTEGER DEFAULT 999999;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_subscription ON users(subscription_plan, subscription_status);
CREATE INDEX IF NOT EXISTS idx_users_trial_ends ON users(trial_ends_at);

-- Comments
COMMENT ON COLUMN users.subscription_plan IS 'Plan: free_beta, plan_1, plan_10, plan_50, plan_100, unlimited';
COMMENT ON COLUMN users.subscription_status IS 'Status: active, expired, cancelled';
COMMENT ON COLUMN users.trial_ends_at IS 'When the free beta access ends';
COMMENT ON COLUMN users.max_gstins IS 'Maximum GSTINs allowed (999999 = unlimited)';
