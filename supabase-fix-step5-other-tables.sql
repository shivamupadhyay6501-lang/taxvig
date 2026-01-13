-- ============================================================================
-- STEP 5: CREATE OPTIMIZED POLICIES FOR OTHER TABLES
-- Run this fifth
-- ============================================================================

-- CUSTOM_KEYWORDS TABLE
CREATE POLICY "Users can view own custom keywords"
ON public.custom_keywords FOR SELECT
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own custom keywords"
ON public.custom_keywords FOR INSERT
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete own custom keywords"
ON public.custom_keywords FOR DELETE
USING (user_id = (SELECT auth.uid()));

-- SAVED_MAPPINGS TABLE
CREATE POLICY "Users can view own saved mappings"
ON public.saved_mappings FOR SELECT
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own saved mappings"
ON public.saved_mappings FOR INSERT
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own saved mappings"
ON public.saved_mappings FOR UPDATE
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete own saved mappings"
ON public.saved_mappings FOR DELETE
USING (user_id = (SELECT auth.uid()));

-- RECONCILIATION_SETTINGS TABLE
CREATE POLICY "Users can view own reconciliation settings"
ON public.reconciliation_settings FOR SELECT
USING (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Users can insert own reconciliation settings"
ON public.reconciliation_settings FOR INSERT
WITH CHECK (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Users can update own reconciliation settings"
ON public.reconciliation_settings FOR UPDATE
USING (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Users can delete own reconciliation settings"
ON public.reconciliation_settings FOR DELETE
USING (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
);
