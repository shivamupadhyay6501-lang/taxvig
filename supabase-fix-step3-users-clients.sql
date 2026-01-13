-- ============================================================================
-- STEP 3: CREATE OPTIMIZED POLICIES FOR USERS AND CLIENTS
-- Run this third
-- ============================================================================

-- USERS TABLE
CREATE POLICY "Users can view own data"
ON public.users FOR SELECT
USING (id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own data"
ON public.users FOR INSERT
WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY "Users can update own data"
ON public.users FOR UPDATE
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

-- CLIENTS TABLE
CREATE POLICY "Users can view own clients"
ON public.clients FOR SELECT
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own clients"
ON public.clients FOR INSERT
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own clients"
ON public.clients FOR UPDATE
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete own clients"
ON public.clients FOR DELETE
USING (user_id = (SELECT auth.uid()));
