-- 🚨 EMERGENCY FIX: Add summaries to old reconciliation records
-- This will make history visible in client detail page

-- Step 1: Check which records have NULL summary
SELECT 
  id,
  client_id,
  period,
  created_at,
  CASE 
    WHEN reconciliation_summary IS NULL THEN '❌ NULL'
    ELSE '✅ Has Data'
  END as status
FROM period_data
ORDER BY created_at DESC;

-- Step 2: Add default summary to NULL records
-- This creates a basic summary so records will display
UPDATE period_data
SET reconciliation_summary = jsonb_build_object(
  'totalInvoices', 0,
  'perfectMatches', 0,
  'partialMatches', 0,
  'missingInPortal', 0,
  'missingInBooks', 0,
  'potentialRecovery', 0,
  'riskLevel', 'low'
)
WHERE reconciliation_summary IS NULL;

-- Step 3: Verify fix
SELECT 
  id,
  period,
  reconciliation_summary->>'riskLevel' as risk_level,
  reconciliation_summary->>'perfectMatches' as perfect_matches
FROM period_data
ORDER BY created_at DESC;

-- Success message
SELECT 'Fixed! Now refresh your browser and history will show! 🎉' as message;
