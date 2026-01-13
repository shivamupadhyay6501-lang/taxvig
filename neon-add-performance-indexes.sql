-- ⚡ PERFORMANCE BOOST: Add Critical Indexes
-- Run this in Neon SQL Editor to make queries 10x faster

-- Clients table indexes
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
CREATE INDEX IF NOT EXISTS idx_clients_user_status ON clients(user_id, status); -- Composite for common query

-- Period data indexes
CREATE INDEX IF NOT EXISTS idx_period_data_client_id ON period_data(client_id);
CREATE INDEX IF NOT EXISTS idx_period_data_period ON period_data(period);
CREATE INDEX IF NOT EXISTS idx_period_data_client_period ON period_data(client_id, period); -- Composite for lookups
CREATE INDEX IF NOT EXISTS idx_period_data_created_at ON period_data(created_at DESC);

-- Custom keywords indexes
CREATE INDEX IF NOT EXISTS idx_custom_keywords_user_id ON custom_keywords(user_id);

-- Saved mappings indexes
CREATE INDEX IF NOT EXISTS idx_saved_mappings_client_id ON saved_mappings(client_id);
CREATE INDEX IF NOT EXISTS idx_saved_mappings_file_type ON saved_mappings(file_type);
CREATE INDEX IF NOT EXISTS idx_saved_mappings_client_file ON saved_mappings(client_id, file_type); -- Composite

-- Reconciliation settings indexes
CREATE INDEX IF NOT EXISTS idx_reconciliation_settings_client_id ON reconciliation_settings(client_id);

-- Users index
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Analyze tables for query optimization
ANALYZE clients;
ANALYZE period_data;
ANALYZE custom_keywords;
ANALYZE saved_mappings;
ANALYZE reconciliation_settings;
ANALYZE users;

-- Success message
SELECT 'Performance indexes created successfully! 🚀' AS status;

-- ============================================
-- QUERY MONITORING QUERIES
-- Run these to find slow queries
-- ============================================

-- 1. Check if indexes are being used
-- EXPLAIN ANALYZE SELECT * FROM clients WHERE user_id = 'your_user_id' AND status = 'active';

-- 2. Find missing indexes (run after some usage)
-- SELECT schemaname, tablename, attname, n_distinct, correlation
-- FROM pg_stats
-- WHERE schemaname = 'public'
-- ORDER BY abs(correlation) DESC;

-- 3. Check index usage stats
-- SELECT 
--   schemaname,
--   tablename,
--   indexname,
--   idx_scan as index_scans,
--   idx_tup_read as tuples_read,
--   idx_tup_fetch as tuples_fetched
-- FROM pg_stat_user_indexes
-- WHERE schemaname = 'public'
-- ORDER BY idx_scan DESC;

-- 4. Find slow queries (if pg_stat_statements is enabled)
-- SELECT 
--   query,
--   calls,
--   total_exec_time,
--   mean_exec_time,
--   max_exec_time
-- FROM pg_stat_statements
-- WHERE query NOT LIKE '%pg_stat_statements%'
-- ORDER BY mean_exec_time DESC
-- LIMIT 10;
