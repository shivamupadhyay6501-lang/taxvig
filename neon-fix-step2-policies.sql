-- ============================================================================
-- NEON VERSION: RLS POLICIES (Without auth.uid())
-- For Neon, we'll use a simpler approach with user_id from JWT
-- ============================================================================

-- USERS TABLE - Simple policies
CREATE POLICY "Users can view own data"
ON public.users FOR SELECT
USING (true); -- Allow all for now, will be filtered by app

CREATE POLICY "Users can insert own data"
ON public.users FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update own data"
ON public.users FOR UPDATE
USING (true);

-- CLIENTS TABLE - Simple policies
CREATE POLICY "Users can view own clients"
ON public.clients FOR SELECT
USING (true); -- App will filter by user_id

CREATE POLICY "Users can insert own clients"
ON public.clients FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update own clients"
ON public.clients FOR UPDATE
USING (true);

CREATE POLICY "Users can delete own clients"
ON public.clients FOR DELETE
USING (true);

-- PERIOD_DATA TABLE - Simple policies
CREATE POLICY "Users can view own period data"
ON public.period_data FOR SELECT
USING (true);

CREATE POLICY "Users can insert own period data"
ON public.period_data FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update own period data"
ON public.period_data FOR UPDATE
USING (true);

CREATE POLICY "Users can delete own period data"
ON public.period_data FOR DELETE
USING (true);

-- CUSTOM_KEYWORDS TABLE - Simple policies
CREATE POLICY "Users can view own custom keywords"
ON public.custom_keywords FOR SELECT
USING (true);

CREATE POLICY "Users can insert own custom keywords"
ON public.custom_keywords FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can delete own custom keywords"
ON public.custom_keywords FOR DELETE
USING (true);

-- SAVED_MAPPINGS TABLE - Simple policies
CREATE POLICY "Users can view own saved mappings"
ON public.saved_mappings FOR SELECT
USING (true);

CREATE POLICY "Users can insert own saved mappings"
ON public.saved_mappings FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update own saved mappings"
ON public.saved_mappings FOR UPDATE
USING (true);

CREATE POLICY "Users can delete own saved mappings"
ON public.saved_mappings FOR DELETE
USING (true);

-- RECONCILIATION_SETTINGS TABLE - Simple policies
CREATE POLICY "Users can view own reconciliation settings"
ON public.reconciliation_settings FOR SELECT
USING (true);

CREATE POLICY "Users can insert own reconciliation settings"
ON public.reconciliation_settings FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update own reconciliation settings"
ON public.reconciliation_settings FOR UPDATE
USING (true);

CREATE POLICY "Users can delete own reconciliation settings"
ON public.reconciliation_settings FOR DELETE
USING (true);
