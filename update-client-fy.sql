-- Update all existing clients to current FY (2025-26)
-- Run this in Supabase SQL Editor

UPDATE clients 
SET financial_year = '2025-26'
WHERE financial_year = '2024-25';

-- Verify
SELECT legal_name, gstin, financial_year 
FROM clients 
ORDER BY created_at DESC;
