-- Add name column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS name TEXT;

-- Update existing users with a default name if needed
UPDATE users SET name = email WHERE name IS NULL;
