# 🎯 Cache Maintenance Guide

## 3 Critical Points for Long-Term Performance

### 1. **Selective/Granular Invalidation** ✅

**Problem**: Invalidating too much cache = slow performance
**Solution**: Only invalidate what changed!

#### Available Functions:

```typescript
import { 
  invalidateClientsList,    // Only clients list
  invalidateDashboard,       // Only dashboard data
  invalidateKeywords,        // Only keywords
  invalidateClientCache,     // Specific client
  invalidatePeriodData,      // Specific period
} from '@/lib/cache';
```

#### Usage Examples:

```typescript
// ✅ GOOD: User adds a client
await createClient(data);
invalidateClientsList(userId); // Only clients list

// ✅ GOOD: User accepts an invoice
await updateInvoiceStatus(invoiceId, 'ACCEPT');
invalidateDashboard(); // Only dashboard (recovery amount changes)

// ❌ BAD: Don't do this!
invalidateUserCache(userId); // Clears EVERYTHING!
```

#### When to Use What:

| Action | Invalidate | Why |
|--------|-----------|-----|
| Add/Delete Client | `invalidateClientsList()` | Clients list changed |
| Update Reconciliation | `invalidateDashboard()` | Dashboard stats changed |
| Accept/Reject Invoice | `invalidateDashboard()` | Recovery amount changed |
| Add Keyword | `invalidateKeywords()` | Keywords list changed |
| Update Client Details | `invalidateClientCache()` | Specific client changed |

---

### 2. **SSR Hydration Prevention** 💧

**Problem**: React Hydration Error when SSR data ≠ Client data
**Solution**: Use `fallbackData` in SWR

#### Already Fixed:

```typescript
// hooks/use-clients.ts
export function useClients() {
  const { data, error, isLoading, mutate } = useSWR('/api/clients', fetcher, {
    fallbackData: { clients: [] }, // ✅ Prevents hydration errors
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });
  
  return {
    clients: data?.clients || [], // ✅ Always returns array
    isLoading,
    isError: error,
    refresh: mutate,
  };
}
```

#### Best Practices:

1. **Always provide fallbackData**
   ```typescript
   fallbackData: { clients: [] } // Empty array, not null/undefined
   ```

2. **Always use default values**
   ```typescript
   clients: data?.clients || [] // Not just data.clients
   ```

3. **Consistent data structure**
   ```typescript
   // API should always return same shape
   return NextResponse.json({ clients: [] }); // Not { data: [] }
   ```

---

### 3. **Query Monitoring & Composite Indexes** 📊

**Problem**: Slow queries even with cache
**Solution**: Monitor queries + Add composite indexes

#### Step 1: Run Performance Indexes

```sql
-- File: neon-add-performance-indexes.sql
-- Copy paste in Neon SQL Editor and execute
```

#### Step 2: Monitor Cache Performance

```typescript
import { cacheMonitor } from '@/lib/cache-monitor';

// Check cache stats
cacheMonitor.logStats();

// Output:
// 📊 Cache Performance:
//    Hits: 450
//    Misses: 50
//    Hit Rate: 90%
//    Total Requests: 500
```

#### Step 3: Find Slow Queries in Neon

```sql
-- 1. Check if indexes are being used
EXPLAIN ANALYZE 
SELECT * FROM clients 
WHERE user_id = 'your_user_id' AND status = 'active';

-- Look for "Index Scan" (good) vs "Seq Scan" (bad)

-- 2. Check index usage stats
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;

-- If idx_scan = 0, index is not being used!
```

#### Step 4: Add Composite Indexes for Common Queries

```sql
-- Example: If you often query by user_id AND status
CREATE INDEX idx_clients_user_status 
ON clients(user_id, status);

-- Example: If you often query by client_id AND period
CREATE INDEX idx_period_data_client_period 
ON period_data(client_id, period);
```

#### When to Add Composite Index:

✅ **Add composite index if:**
- Query uses 2+ columns in WHERE clause
- Query is run frequently (>100 times/day)
- Query is slow (>100ms)

❌ **Don't add if:**
- Query is rarely used
- Table has <1000 rows
- Already have single-column indexes that work

---

## Performance Monitoring Checklist

### Daily:
- [ ] Check cache hit rate: `cacheMonitor.logStats()`
- [ ] Should be >80% hit rate

### Weekly:
- [ ] Check slow queries in Neon dashboard
- [ ] Look for queries >100ms
- [ ] Add indexes if needed

### Monthly:
- [ ] Run `ANALYZE` on all tables
- [ ] Check index usage stats
- [ ] Remove unused indexes

---

## Troubleshooting

### Cache Hit Rate <50%?

**Possible causes:**
1. TTL too short → Increase cache TTL
2. Too much invalidation → Use selective invalidation
3. High traffic → Increase cache size

**Fix:**
```typescript
// Increase TTL for static data
withCache(key, fetcher, 600); // 10 minutes instead of 5

// Increase cache size
class FastCache {
  private maxSize = 2000; // Increase from 1000
}
```

### Still Seeing Slow Queries?

**Debug steps:**
1. Check if indexes exist: `\d+ table_name` in Neon
2. Check if indexes are used: `EXPLAIN ANALYZE query`
3. Check cache stats: `cache.getStats()`
4. Check network tab: Are API calls being made?

### Hydration Errors?

**Fix:**
1. Add `fallbackData` to all SWR hooks
2. Use `data?.field || defaultValue` pattern
3. Ensure API always returns same shape

---

## Pro Tips

### 1. Cache Warming
```typescript
// Warm cache on app start
export async function warmCache(userId: string) {
  await getClients(userId); // Loads into cache
  await getCustomKeywords(userId);
}
```

### 2. Stale-While-Revalidate
```typescript
// API returns stale data while fetching fresh
const CACHE_HEADERS = {
  'Cache-Control': 'private, max-age=300, stale-while-revalidate=60',
};
```

### 3. Conditional Caching
```typescript
// Don't cache error responses
export async function withCache<T>(key: string, fetcher: () => Promise<T>) {
  try {
    const data = await fetcher();
    cache.set(key, data);
    return data;
  } catch (error) {
    // Don't cache errors!
    throw error;
  }
}
```

---

## Summary

✅ **Selective Invalidation**: Only clear what changed
✅ **Hydration Fix**: Use fallbackData in SWR
✅ **Query Monitoring**: Check slow queries weekly
✅ **Composite Indexes**: Add for multi-column queries
✅ **Cache Monitoring**: Track hit rate daily

**Target Metrics:**
- Cache Hit Rate: >80%
- API Response Time: <100ms
- Page Load Time: <1s
- Database Query Time: <50ms

Ab tera app long-term ke liye optimized hai! 🚀
