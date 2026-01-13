-- ============================================================================
-- SMART MAPPER COMPLETE SETUP
-- Run this entire file in Supabase SQL Editor
-- ============================================================================

-- 1. Saved Mappings Table (Column mapping memory per client)
-- ============================================================================
CREATE TABLE IF NOT EXISTS saved_mappings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  file_type TEXT NOT NULL CHECK (file_type IN ('tally', 'gstr2b')),
  mapping_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, file_type)
);

CREATE INDEX IF NOT EXISTS idx_saved_mappings_client_id ON saved_mappings(client_id);

ALTER TABLE saved_mappings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own saved mappings" ON saved_mappings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = saved_mappings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own saved mappings" ON saved_mappings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = saved_mappings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own saved mappings" ON saved_mappings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = saved_mappings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own saved mappings" ON saved_mappings
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = saved_mappings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE TRIGGER update_saved_mappings_updated_at BEFORE UPDATE ON saved_mappings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 2. Custom Keywords Table (User-defined column names)
-- ============================================================================
CREATE TABLE IF NOT EXISTS custom_keywords (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  custom_keyword TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_custom_keywords_user_id ON custom_keywords(user_id);

ALTER TABLE custom_keywords ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own custom keywords" ON custom_keywords
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own custom keywords" ON custom_keywords
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own custom keywords" ON custom_keywords
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- DONE! Your Smart Mapper is ready.
-- ============================================================================

-- Verify tables were created:
SELECT 
  'saved_mappings' as table_name, 
  COUNT(*) as row_count 
FROM saved_mappings
UNION ALL
SELECT 
  'custom_keywords' as table_name, 
  COUNT(*) as row_count 
FROM custom_keywords;
