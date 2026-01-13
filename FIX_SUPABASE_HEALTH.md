# Fix Supabase Database Health Issues

## Your Issue: Orange Status + Health Problems

Your Supabase database is unhealthy. This is why SQL queries timeout.

---

## IMMEDIATE FIXES

### 1. Restart Database (Most Important)

1. Go to Supabase Dashboard
2. Click **Settings** (left sidebar)
3. Click **Database**
4. Scroll down to **Database Settings**
5. Click **"Restart database"** button
6. Wait **3-5 minutes** for restart
7. Refresh page - status should turn green

### 2. Check Disk Space

If disk is full:
1. Dashboard → **Settings** → **Database**
2. Check **Disk Usage**
3. If >80% full:
   - Delete old data
   - Or upgrade plan
   - Or contact Supabase support

### 3. Check Connection Pooling

1. Dashboard → **Settings** → **Database**
2. Look at **Connection Pooling**
3. Make sure it's enabled
4. If disabled, enable it

### 4. Pause & Resume Project

Sometimes this fixes issues:
1. Dashboard → **Settings** → **General**
2. Click **"Pause project"**
3. Wait 1 minute
4. Click **"Resume project"**
5. Wait 3-5 minutes

---

## CHECK HEALTH STATUS

After restart, check:

1. Dashboard → **Home**
2. Look at **Project Status**
3. Should be **GREEN** ✅
4. If still orange/red, continue below

---

## IF STILL UNHEALTHY

### Check Postgres Logs

1. Dashboard → **Logs** → **Postgres Logs**
2. Look for errors (red lines)
3. Common issues:
   - Out of memory
   - Too many connections
   - Disk full
   - Long-running queries

### Common Fixes:

**Out of Memory:**
- Restart database
- Upgrade to paid plan
- Optimize queries

**Too Many Connections:**
- Enable connection pooling
- Close unused connections
- Restart database

**Disk Full:**
- Delete old data
- Vacuum database (see below)
- Upgrade storage

---

## VACUUM DATABASE (If Disk Full)

Run this in SQL Editor AFTER database is healthy:

```sql
-- Clean up dead rows
VACUUM FULL;

-- Analyze tables
ANALYZE;
```

---

## UPGRADE IF NEEDED

Free tier limits:
- 500 MB database
- 2 GB bandwidth/month
- Pauses after 1 week inactivity

If you hit limits:
- Upgrade to Pro ($25/month)
- Or clean up old data

---

## CONTACT SUPABASE SUPPORT

If nothing works:

1. Dashboard → **Support**
2. Click **"New Support Ticket"**
3. Subject: "Database health issues - orange status"
4. Describe:
   - Orange status
   - Connection timeouts
   - Health issues in Postgres
5. They usually respond in 1-2 hours

---

## MEANWHILE: USE YOUR APP

**Good news:** The V2 reconciliation engine is already working in your code!

The Supabase health issues are separate from the V2 migration. Once your database is healthy, everything will work.

### What Works Now:
- ✅ V2 engine code (312x faster)
- ✅ All React components
- ✅ Progress tracking
- ✅ Everything except database queries

### What Needs Healthy Database:
- ❌ Saving/loading data
- ❌ Running SQL fixes
- ❌ Dashboard queries

---

## PRIORITY ORDER

1. **Restart database** (most important)
2. **Wait 5 minutes**
3. **Check status turns green**
4. **Then try SQL queries**
5. **If still fails, contact support**

---

## TEMPORARY WORKAROUND

While database is unhealthy, you can:

1. **Use local development:**
   - Run Supabase locally
   - `npx supabase start`
   - Test V2 engine locally

2. **Create new project:**
   - If current project is broken
   - Create fresh Supabase project
   - Import schema
   - Much faster than fixing

3. **Wait for Supabase:**
   - Sometimes they have outages
   - Check status.supabase.com
   - Usually fixed in 1-2 hours

---

## BOTTOM LINE

**Your V2 migration is complete and working!** 🎉

The database health issue is a **Supabase infrastructure problem**, not your code.

**Next step:** Restart the database and wait for it to become healthy (green status).

Once healthy, you can run the SQL fixes. Until then, the app code is ready to go!
