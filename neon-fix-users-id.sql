-- Fix users table ID column to accept Clerk IDs (which are not UUIDs)

-- Step 1: Drop foreign key constraints
ALTER TABLE clients DROP CONSTRAINT IF EXISTS clients_user_id_fkey;
ALTER TABLE custom_keywords DROP CONSTRAINT IF EXISTS custom_keywords_user_id_fkey;
ALTER TABLE saved_mappings DROP CONSTRAINT IF EXISTS saved_mappings_user_id_fkey;

-- Step 2: Change users.id to TEXT
ALTER TABLE users ALTER COLUMN id TYPE TEXT;

-- Step 3: Change user_id columns in other tables to TEXT
ALTER TABLE clients ALTER COLUMN user_id TYPE TEXT;
ALTER TABLE custom_keywords ALTER COLUMN user_id TYPE TEXT;
ALTER TABLE saved_mappings ALTER COLUMN user_id TYPE TEXT;

-- Step 4: Re-add foreign key constraints
ALTER TABLE clients ADD CONSTRAINT clients_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE custom_keywords ADD CONSTRAINT custom_keywords_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE saved_mappings ADD CONSTRAINT saved_mappings_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
