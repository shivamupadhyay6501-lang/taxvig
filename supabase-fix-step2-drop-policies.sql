-- ============================================================================
-- STEP 2: DROP OLD POLICIES
-- Run this second
-- ============================================================================

-- Drop users policies
DROP POLICY IF EXISTS "Users can view own data" ON public.users;
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;

-- Drop clients policies
DROP POLICY IF EXISTS "Users can view own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can insert own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can update own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can delete own clients" ON public.clients;

-- Drop period_data policies
DROP POLICY IF EXISTS "Users can view own period data" ON public.period_data;
DROP POLICY IF EXISTS "Users can insert own period data" ON public.period_data;
DROP POLICY IF EXISTS "Users can update own period data" ON public.period_data;
DROP POLICY IF EXISTS "Users can delete own period data" ON public.period_data;

-- Drop custom_keywords policies
DROP POLICY IF EXISTS "Users can view own custom keywords" ON public.custom_keywords;
DROP POLICY IF EXISTS "Users can insert own custom keywords" ON public.custom_keywords;
DROP POLICY IF EXISTS "Users can delete own custom keywords" ON public.custom_keywords;

-- Drop saved_mappings policies
DROP POLICY IF EXISTS "Users can view own saved mappings" ON public.saved_mappings;
DROP POLICY IF EXISTS "Users can insert own saved mappings" ON public.saved_mappings;
DROP POLICY IF EXISTS "Users can update own saved mappings" ON public.saved_mappings;
DROP POLICY IF EXISTS "Users can delete own saved mappings" ON public.saved_mappings;

-- Drop reconciliation_settings policies
DROP POLICY IF EXISTS "Users can view own reconciliation settings" ON public.reconciliation_settings;
DROP POLICY IF EXISTS "Users can insert own reconciliation settings" ON public.reconciliation_settings;
DROP POLICY IF EXISTS "Users can update own reconciliation settings" ON public.reconciliation_settings;
DROP POLICY IF EXISTS "Users can delete own reconciliation settings" ON public.reconciliation_settings;
