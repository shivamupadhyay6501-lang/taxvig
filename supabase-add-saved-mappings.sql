-- Migration: Add saved_mappings table for Universal Mapper
-- Run this in Supabase SQL Editor if you already have the base schema

-- Saved Mappings Table (for Universal Mapper memory)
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

-- Index for better query performance
CREATE INDEX IF NOT EXISTS idx_saved_mappings_client_id ON saved_mappings(client_id);

-- Enable RLS
ALTER TABLE saved_mappings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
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

-- Trigger to auto-update updated_at
CREATE TRIGGER update_saved_mappings_updated_at BEFORE UPDATE ON saved_mappings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
