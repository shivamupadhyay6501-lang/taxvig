-- Quick check: Do we have any reconciliation data?

-- 1. Check total period_data records
SELECT COUNT(*) as total_records FROM period_data;

-- 2. Check records per client
SELECT 
  c.legal_name,
  c.gstin,
  COUNT(pd.id) as reconciliation_count
FROM clients c
LEFT JOIN period_data pd ON c.id = pd.client_id
GROUP BY c.id, c.legal_name, c.gstin
ORDER BY reconciliation_count DESC;

-- 3. Check if reconciliation_summary exists
SELECT 
  id,
  client_id,
  period,
  CASE 
    WHEN reconciliation_summary IS NULL THEN 'NULL'
    WHEN reconciliation_summary::text = 'null' THEN 'null string'
    ELSE 'Has data'
  END as summary_status,
  created_at
FROM period_data
ORDER BY created_at DESC
LIMIT 10;

-- 4. Sample reconciliation_summary structure
SELECT 
  period,
  reconciliation_summary
FROM period_data
WHERE reconciliation_summary IS NOT NULL
LIMIT 1;
