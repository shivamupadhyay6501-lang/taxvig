-- Reconciliation Settings Table
-- Per-client tolerance and matching rules

CREATE TABLE IF NOT EXISTS reconciliation_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE UNIQUE,
  
  -- Amount tolerance
  amount_tolerance_type TEXT NOT NULL DEFAULT 'percentage' CHECK (amount_tolerance_type IN ('strict', 'percentage', 'fixed')),
  amount_tolerance_value DECIMAL(10,2) NOT NULL DEFAULT 0.5,
  
  -- Date tolerance
  date_tolerance_days INTEGER NOT NULL DEFAULT 2,
  
  -- GSTIN matching
  gstin_strict BOOLEAN NOT NULL DEFAULT false,
  
  -- Minimum invoice amount
  ignore_below_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  
  -- Tax component matching
  match_tax_components BOOLEAN NOT NULL DEFAULT false,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_reconciliation_settings_client_id ON reconciliation_settings(client_id);

-- Enable RLS
ALTER TABLE reconciliation_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own reconciliation settings" ON reconciliation_settings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = reconciliation_settings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own reconciliation settings" ON reconciliation_settings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = reconciliation_settings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own reconciliation settings" ON reconciliation_settings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = reconciliation_settings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own reconciliation settings" ON reconciliation_settings
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM clients 
      WHERE clients.id = reconciliation_settings.client_id 
      AND clients.user_id = auth.uid()
    )
  );

-- Trigger to auto-update updated_at
CREATE TRIGGER update_reconciliation_settings_updated_at BEFORE UPDATE ON reconciliation_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
