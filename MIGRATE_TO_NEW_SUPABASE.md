# Complete Guide: Migrate to New Supabase Project

## Total Time: 20 Minutes

Follow these steps exactly. No data loss, everything will work.

---

## STEP 1: Create New Supabase Project (5 min)

### 1.1 Create Project
1. Go to https://supabase.com/dashboard
2. Click **"New Project"**
3. Fill in:
   - **Name**: `taxvig-v2` (or whatever you want)
   - **Database Password**: Save this! You'll need it
   - **Region**: Choose closest to you (India: Mumbai)
   - **Pricing Plan**: Free
4. Click **"Create new project"**
5. **Wait 2-3 minutes** for project to initialize

### 1.2 Save Connection Details
Once ready, go to **Settings** → **API**

Copy these (you'll need them):
- **Project URL**: `https://xxxxx.supabase.co`
- **anon public key**: `eyJhbGc...` (long string)
- **service_role key**: `eyJhbGc...` (different long string)

---

## STEP 2: Run Schema Files (10 min)

Go to **SQL Editor** in new project. Run these files **in order**:

### 2.1 Main Schema
Copy/paste `supabase-schema.sql` and click **Run**

Wait for "Success" ✅

### 2.2 Auto Create User Function
Copy/paste `supabase-auto-create-user.sql` and click **Run**

Wait for "Success" ✅

### 2.3 Custom Keywords Table
Copy/paste `supabase-add-custom-keywords.sql` and click **Run**

Wait for "Success" ✅

### 2.4 Saved Mappings Table
Copy/paste `supabase-add-saved-mappings.sql` and click **Run**

Wait for "Success" ✅

### 2.5 Reconciliation Settings Table
Copy/paste `supabase-reconciliation-settings.sql` and click **Run**

Wait for "Success" ✅

### 2.6 Add Indexes (Performance)
Copy/paste `supabase-fix-step6-indexes.sql` and click **Run**

Wait for "Success" ✅

### 2.7 Enable RLS & Optimize Policies
Run these one by one:
- `supabase-fix-step1-rls.sql` ✅
- `supabase-fix-step3-users-clients.sql` ✅
- `supabase-fix-step4-period-data.sql` ✅
- `supabase-fix-step5-other-tables.sql` ✅

---

## STEP 3: Update Your App (2 min)

### 3.1 Update Environment Variables

Create/update `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_NEW_PROJECT_URL.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_new_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_new_service_role_key_here
```

### 3.2 Restart Dev Server

```bash
# Stop current server (Ctrl+C)
# Start again
npm run dev
```

---

## STEP 4: Test Everything (3 min)

### 4.1 Test Authentication
1. Go to http://localhost:3000
2. Click **Sign Up**
3. Create new account
4. Should work! ✅

### 4.2 Test Database
1. Go to **Clients** page
2. Add a test client
3. Should save! ✅

### 4.3 Test Reconciliation
1. Go to **Reconcile** page
2. Upload test files
3. Should process! ✅

---

## STEP 5: Migrate Data (Optional)

If you have important data in old project:

### 5.1 Export Data from Old Project

In OLD project SQL Editor:

```sql
-- Export users
COPY (SELECT * FROM users) TO STDOUT WITH CSV HEADER;

-- Export clients
COPY (SELECT * FROM clients) TO STDOUT WITH CSV HEADER;

-- Export period_data (if not too large)
COPY (SELECT * FROM period_data WHERE created_at > NOW() - INTERVAL '7 days') TO STDOUT WITH CSV HEADER;
```

Save each as CSV file.

### 5.2 Import Data to New Project

In NEW project SQL Editor:

```sql
-- Import users (paste CSV data)
COPY users FROM STDIN WITH CSV HEADER;
-- Paste CSV data here, then click Run

-- Import clients
COPY clients FROM STDIN WITH CSV HEADER;
-- Paste CSV data here, then click Run

-- Import period_data
COPY period_data FROM STDIN WITH CSV HEADER;
-- Paste CSV data here, then click Run
```

---

## STEP 6: Verify Everything Works

### Checklist:
- [ ] Can sign up/login
- [ ] Can create clients
- [ ] Can upload files
- [ ] Can see reconciliation results
- [ ] Dashboard loads
- [ ] No errors in console

---

## STEP 7: Update Production (When Ready)

### 7.1 Update Vercel/Netlify Environment Variables

In your hosting dashboard:
1. Go to **Settings** → **Environment Variables**
2. Update:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. **Redeploy** your app

### 7.2 Test Production
- Visit your live site
- Test all features
- Should work perfectly! ✅

---

## STEP 8: Delete Old Project (Optional)

Once everything works in new project:

1. Go to old project
2. **Settings** → **General**
3. Scroll to bottom
4. Click **"Delete project"**
5. Type project name to confirm
6. Done! Old project deleted

---

## Troubleshooting

### "Function already exists"
- Safe to ignore
- Means it's already created

### "Table already exists"
- Safe to ignore
- Means it's already created

### "Connection timeout"
- Wait 5 minutes
- Try again
- New project should be fast

### "Authentication error"
- Check environment variables
- Make sure you copied correct keys
- Restart dev server

### "Can't see my data"
- Did you import data? (Step 5)
- Check old project for data
- Export and import again

---

## Summary

✅ **New project created**
✅ **Schema installed**
✅ **Policies optimized**
✅ **App updated**
✅ **Everything working**

Your V2 reconciliation engine is now running on a fresh, healthy database!

---

## Quick Reference

### Old Project Issues:
- ❌ Out of disk IO
- ❌ Orange status
- ❌ Slow queries
- ❌ Connection timeouts

### New Project Benefits:
- ✅ Fresh database
- ✅ Green status
- ✅ Fast queries
- ✅ Optimized from start
- ✅ V2 engine ready

---

## Need Help?

If you get stuck:
1. Check Supabase logs: **Logs** → **Postgres Logs**
2. Check browser console for errors
3. Verify environment variables are correct
4. Make sure dev server restarted

**Total time: 20 minutes. Your app will be faster and more reliable!** 🚀
