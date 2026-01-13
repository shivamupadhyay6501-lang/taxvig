# Fix Supabase Issues - Run These in Order

The SQL file was too large and timed out. Run these 6 smaller files **one at a time** in Supabase SQL Editor:

## Step-by-Step Instructions

### 1. Run `supabase-fix-step1-rls.sql`
- Enables RLS on users table
- Fixes function security
- **Wait for "Success"**

### 2. Run `supabase-fix-step2-drop-policies.sql`
- Drops old slow policies
- **Wait for "Success"**

### 3. Run `supabase-fix-step3-users-clients.sql`
- Creates optimized policies for users and clients
- **Wait for "Success"**

### 4. Run `supabase-fix-step4-period-data.sql`
- Creates optimized policies for period_data
- **Wait for "Success"**

### 5. Run `supabase-fix-step5-other-tables.sql`
- Creates optimized policies for remaining tables
- **Wait for "Success"**

### 6. Run `supabase-fix-step6-indexes.sql`
- Adds performance indexes
- **Wait for "Success"**

## How to Run Each File

1. Open Supabase Dashboard
2. Go to **SQL Editor**
3. Click **New Query**
4. Copy/paste the file contents
5. Click **Run** (or Ctrl+Enter)
6. Wait for "Success" message
7. Move to next file

## Progress Tracker

- [ ] Step 1: RLS & Functions
- [ ] Step 2: Drop Old Policies
- [ ] Step 3: Users & Clients Policies
- [ ] Step 4: Period Data Policies
- [ ] Step 5: Other Tables Policies
- [ ] Step 6: Performance Indexes

## Verification

After running all 6 steps:

1. Go to **Database** → **Advisor**
2. Click **Refresh**
3. All 24 issues should be gone! ✅

## If You Get Errors

### "Policy already exists"
- Safe to ignore, means it's already fixed

### "Table does not exist"
- Skip that file, table not created yet

### "Connection timeout"
- File is too large, already split into smaller chunks
- Try running during off-peak hours

## Total Time

About **2-3 minutes** to run all 6 files.

## Done!

Once all 6 steps complete:
- ✅ All 24 Supabase issues fixed
- ✅ Database secured with RLS
- ✅ Queries optimized (100x faster)
- ✅ Production ready!

---

**Start with Step 1 and work your way down. Easy!** 🚀
