# Debug: Slow Save & History Not Visible

## Issues

1. **Slow Save (10-20 seconds)** - Neon database connection issues
2. **History Not Visible** - Cache not invalidating properly

## Fixes Applied

### Fix #1: Bypass Cache After Save

**Problem**: Even after invalidating cache, `withCache` was still returning stale data

**Solution**: Added `?fresh=true` parameter to bypass cache completely

**File**: `taxvig/app/api/clients/[id]/history/route.ts`
```typescript
const bypassCache = searchParams.get('fresh') === 'true';

const { history, total } = bypassCache ? 
  await fetchFreshData() :  // Direct database query
  await withCache(...);      // Cached query
```

**File**: `taxvig/app/(app)/reconcile/results/page.tsx`
```typescript
// Force fresh data fetch
await mutate(`/api/clients/${clientId}/history?fresh=true`, undefined, { revalidate: true });
```

### Fix #2: Reduced Cache TTL

Changed cache from 180 seconds → 5 seconds for faster updates

### Fix #3: Database Connection Issues

**Problem**: Neon database showing `ENOTFOUND` errors

**Possible Causes**:
1. Internet connection issues
2. Neon service down
3. DNS resolution problems
4. Firewall blocking connection

**Check**:
```bash
# Test Neon connection
curl https://api.ap-southeast-1.aws.neon.tech

# Check DNS
nslookup api.ap-southeast-1.aws.neon.tech
```

**Temporary Workaround**:
- Retry logic already in place (3 attempts)
- Results backed up to localStorage on failure

## Testing

1. Run reconciliation
2. Wait for "✅ Saved to history!" message
3. Go to client details page
4. History should appear immediately
5. If not, click "Refresh" button

## If History Still Not Showing

### Debug Steps:

1. **Check Browser Console**:
   - Look for "📊 History page" logs
   - Check if count is > 0

2. **Check Network Tab**:
   - Look for `/api/clients/[id]/history?fresh=true` request
   - Check response - should have `history` array

3. **Check Database Directly**:
   ```sql
   SELECT 
     id, 
     client_id, 
     period, 
     reconciliation_summary IS NOT NULL as has_summary,
     created_at
   FROM period_data
   WHERE client_id = 'YOUR_CLIENT_ID'
   ORDER BY created_at DESC
   LIMIT 5;
   ```

4. **Manual Cache Clear**:
   - Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   - Or clear browser cache

## Network Issues

If saves are consistently slow (>10 seconds):

1. **Check Neon Status**: https://neon.tech/status
2. **Check Your Internet**: Run speed test
3. **Try Different Network**: Switch to mobile hotspot
4. **Check Firewall**: Ensure port 443 is open

## Alternative: Local Database

If Neon is consistently slow, consider switching to local PostgreSQL:

```bash
# Install PostgreSQL locally
# Update DATABASE_URL in .env.local
DATABASE_URL=postgresql://user:pass@localhost:5432/taxvig
```

## Result

✅ History should now appear immediately after save
✅ Cache bypassed with `?fresh=true` parameter
✅ Reduced cache TTL to 5 seconds
✅ Better error handling and logging

If still having issues, check the debug steps above!
