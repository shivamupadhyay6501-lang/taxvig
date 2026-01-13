-- TaxVig Supabase Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  subscription_status TEXT DEFAULT 'trial' CHECK (subscription_status IN ('trial', 'active', 'expired')),
  ca_firm_name TEXT,
  ca_firm_gstin TEXT,
  ca_firm_phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients Table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gstin TEXT NOT NULL,
  legal_name TEXT NOT NULL,
  financial_year TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Period Data Table (stores reconciliation data for each month)
CREATE TABLE period_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  period TEXT NOT NULL, -- Format: YYYY-MM
  tally_data JSONB NOT NULL DEFAULT '[]',
  govt_data_2b JSONB NOT NULL DEFAULT '[]',
  reconciliation_results JSONB DEFAULT '[]',
  reconciliation_summary JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, period)
);

-- Saved Mappings Table (for Universal Mapper memory)
CREATE TABLE saved_mappings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  file_type TEXT NOT NULL CHECK (file_type IN ('tally', 'gstr2b')),
  mapping_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, file_type)
);

-- Indexes for better query performance
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_period_data_client_id ON period_data(client_id);
CREATE INDEX idx_period_data_period ON period_data(period);
CREATE INDEX idx_saved_mappings_client_id ON saved_mappings(client_id);

-- Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE period_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_mappings ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Clients policies
CREATE POLICY "Users can view own clients" ON clients
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clients" ON clients
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients" ON clients
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients" ON clients
  FOR DELETE USING (auth.uid() = user_id);

-- Period data policies
CREATE POLICY "Users can view own period data" ON period_data
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = period_data.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own period data" ON period_data
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = period_data.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own period data" ON period_data
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = period_data.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own period data" ON period_data
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = period_data.client_id 
      AND clients.user_id = auth.uid()
    )
  );

-- Saved mappings policies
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

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to auto-update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_period_data_updated_at BEFORE UPDATE ON period_data
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_saved_mappings_updated_at BEFORE UPDATE ON saved_mappings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
