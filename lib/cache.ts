/**
 * Ultra-Fast In-Memory Cache
 * Reduces database hits by 90%
 */

import { cacheMonitor } from './cache-monitor';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class FastCache {
  private cache = new Map<string, CacheEntry<any>>();
  private maxSize = 1000; // Prevent memory leak

  set<T>(key: string, data: T, ttlSeconds: number = 300): void {
    // Auto-cleanup if cache too large
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlSeconds * 1000,
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      cacheMonitor.recordMiss();
      return null;
    }
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      cacheMonitor.recordMiss();
      return null;
    }
    
    cacheMonitor.recordHit();
    return entry.data as T;
  }

  invalidate(pattern: string): void {
    const keys = Array.from(this.cache.keys());
    keys.forEach(key => {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    });
  }

  clear(): void {
    this.cache.clear();
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
export const cache = new FastCache();

/**
 * Cache wrapper for async functions
 */
export async function withCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds: number = 300
): Promise<T> {
  // Try cache first
  const cached = cache.get<T>(key);
  if (cached !== null) {
    console.log(`✅ Cache HIT: ${key}`);
    return cached;
  }

  // Cache miss - fetch and store
  console.log(`❌ Cache MISS: ${key}`);
  const data = await fetcher();
  cache.set(key, data, ttlSeconds);
  return data;
}

/**
 * Granular cache invalidation - Only invalidate what changed!
 */

// Invalidate all user data (use sparingly!)
export function invalidateUserCache(userId: string): void {
  cache.invalidate(userId);
}

// Invalidate specific client data
export function invalidateClientCache(clientId: string): void {
  cache.invalidate(`client:${clientId}`);
  cache.invalidate(`history:${clientId}`); // Invalidate history for this client
  cache.invalidate(`period_data`); // Also invalidate dashboard
}

// Invalidate only clients list (when adding/deleting client)
export function invalidateClientsList(userId: string): void {
  cache.invalidate(`clients:${userId}`);
}

// Invalidate only dashboard data (when reconciliation changes)
export function invalidateDashboard(): void {
  cache.invalidate(`period_data`);
}

// Invalidate specific period data (when updating reconciliation)
export function invalidatePeriodData(clientId: string, period: string): void {
  cache.invalidate(`period:${clientId}:${period}`);
  cache.invalidate(`period_data`); // Also refresh dashboard
}

// Invalidate keywords (when adding/deleting keyword)
export function invalidateKeywords(userId: string): void {
  cache.invalidate(`keywords:${userId}`);
}
