-- ============================================================================
-- SMART MAPPER SETUP - CLEAN VERSION
-- Only adds what's missing (custom_keywords table)
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Custom Keywords Table (User-defined column names)
-- ============================================================================
CREATE TABLE IF NOT EXISTS custom_keywords (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  custom_keyword TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for better query performance
CREATE INDEX IF NOT EXISTS idx_custom_keywords_user_id ON custom_keywords(user_id);

-- Enable RLS
ALTER TABLE custom_keywords ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view own custom keywords" ON custom_keywords;
DROP POLICY IF EXISTS "Users can insert own custom keywords" ON custom_keywords;
DROP POLICY IF EXISTS "Users can delete own custom keywords" ON custom_keywords;

-- RLS Policies
CREATE POLICY "Users can view own custom keywords" ON custom_keywords
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own custom keywords" ON custom_keywords
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own custom keywords" ON custom_keywords
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- DONE! Verify tables exist:
-- ============================================================================

SELECT 
  'saved_mappings' as table_name, 
  COUNT(*) as row_count 
FROM saved_mappings
UNION ALL
SELECT 
  'custom_keywords' as table_name, 
  COUNT(*) as row_count 
FROM custom_keywords;
