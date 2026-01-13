-- ============================================================================
-- STEP 6: CREATE INDEXES FOR PERFORMANCE
-- Run this last
-- ============================================================================

-- Index for faster RLS policy checks
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON public.clients(user_id);
CREATE INDEX IF NOT EXISTS idx_period_data_client_id ON public.period_data(client_id);
CREATE INDEX IF NOT EXISTS idx_custom_keywords_user_id ON public.custom_keywords(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_mappings_user_id ON public.saved_mappings(user_id);
CREATE INDEX IF NOT EXISTS idx_reconciliation_settings_client_id ON public.reconciliation_settings(client_id);

-- Index for common queries
CREATE INDEX IF NOT EXISTS idx_period_data_period ON public.period_data(period);
CREATE INDEX IF NOT EXISTS idx_clients_status ON public.clients(status);
CREATE INDEX IF NOT EXISTS idx_saved_mappings_client_file_type ON public.saved_mappings(client_id, file_type);
