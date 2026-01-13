# 🔍 Debug: Reconciliation History Not Showing

## Current Status:
- ✅ API calls successful (200 status)
- ✅ No errors in console
- ❌ History not displaying in UI

## Possible Causes:

### 1. **No Data in Database** (Most Likely)
Database might be empty - no reconciliations done yet.

**Check:**
```sql
-- Run in Neon SQL Editor: check-period-data.sql
SELECT COUNT(*) FROM period_data;
```

**If 0 records**: You need to do a reconciliation first!
- Go to `/reconcile`
- Upload Tally + GSTR-2B files
- Complete reconciliation
- Then history will show

### 2. **Data Exists But Summary is NULL**
Records exist but `reconciliation_summary` field is empty.

**Check:**
```sql
SELECT 
  id, 
  period,
  reconciliation_summary 
FROM period_data 
LIMIT 5;
```

**If NULL**: Old reconciliations before summary feature was added.
- Do a new reconciliation
- Or run migration to populate summaries

### 3. **Client ID Mismatch**
Wrong client ID being passed.

**Check Console Logs:**
```
🔍 Client Detail Debug: {
  clientId: "...",
  historyCount: 0,  ← Should be > 0 if data exists
  history: []
}
```

### 4. **SWR Cache Issue**
Stale cache returning empty data.

**Fix:**
```typescript
// In browser console:
localStorage.clear();
// Then refresh page
```

## Debug Steps:

### Step 1: Check Browser Console
Look for:
```
📊 History for client xxx: 0 records  ← If 0, no data in DB
✅ Returning 0 history records

🔍 Client Detail Debug: {
  historyCount: 0  ← Confirms no data
}
```

### Step 2: Check Database
Run `check-period-data.sql` in Neon SQL Editor.

Expected output:
```
total_records | 5
legal_name    | reconciliation_count
ABC Ltd       | 3
XYZ Ltd       | 2
```

If `total_records = 0`: **No reconciliations done yet!**

### Step 3: Do a Test Reconciliation
1. Go to `/reconcile`
2. Select client
3. Upload test files
4. Complete reconciliation
5. Go back to client detail page
6. History should now show!

### Step 4: Check API Response
```bash
# In browser DevTools Network tab:
# Look for: /api/clients/[id]/history

# Response should be:
{
  "history": [
    {
      "id": "...",
      "period": "2024-01",
      "reconciliation_summary": { ... }
    }
  ]
}

# If history: [] → No data in database
```

## Quick Fixes:

### Fix 1: Clear Cache
```typescript
// Browser console:
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### Fix 2: Force Refresh
```typescript
// In client detail page, add:
const { history, refresh } = useClientHistory(clientId);

// Then call:
refresh();
```

### Fix 3: Check RLS Policies
```sql
-- Make sure user can read their own data
SELECT * FROM period_data 
WHERE client_id IN (
  SELECT id FROM clients WHERE user_id = 'your_clerk_user_id'
);
```

## Most Likely Solution:

**You haven't done any reconciliations yet!**

1. Go to `/reconcile`
2. Upload files
3. Complete reconciliation
4. Come back to client detail
5. History will appear! ✅

## Logs Added:

Now you'll see these logs:
```
📊 History for client xxx: 5 records  ← Server side
✅ Returning 5 history records

🔍 Client Detail Debug: {           ← Client side
  historyCount: 5,
  history: [...]
}
```

Check these logs to see where data is missing!
