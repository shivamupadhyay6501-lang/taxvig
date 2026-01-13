-- ============================================================================
-- STEP 4: CREATE OPTIMIZED POLICIES FOR PERIOD_DATA
-- Run this fourth
-- ============================================================================

CREATE POLICY "Users can view own period data"
ON public.period_data FOR SELECT
USING (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Users can insert own period data"
ON public.period_data FOR INSERT
WITH CHECK (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Users can update own period data"
ON public.period_data FOR UPDATE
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

CREATE POLICY "Users can delete own period data"
ON public.period_data FOR DELETE
USING (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = (SELECT auth.uid())
  )
);
