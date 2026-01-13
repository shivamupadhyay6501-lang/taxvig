/**
 * Cache Performance Monitor
 * Track cache hits/misses and performance
 */

interface CacheStats {
  hits: number;
  misses: number;
  hitRate: number;
  totalRequests: number;
}

class CacheMonitor {
  private stats = {
    hits: 0,
    misses: 0,
  };

  recordHit(): void {
    this.stats.hits++;
  }

  recordMiss(): void {
    this.stats.misses++;
  }

  getStats(): CacheStats {
    const total = this.stats.hits + this.stats.misses;
    const hitRate = total > 0 ? (this.stats.hits / total) * 100 : 0;

    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate: Math.round(hitRate * 100) / 100,
      totalRequests: total,
    };
  }

  reset(): void {
    this.stats.hits = 0;
    this.stats.misses = 0;
  }

  logStats(): void {
    const stats = this.getStats();
    console.log('📊 Cache Performance:');
    console.log(`   Hits: ${stats.hits}`);
    console.log(`   Misses: ${stats.misses}`);
    console.log(`   Hit Rate: ${stats.hitRate}%`);
    console.log(`   Total Requests: ${stats.totalRequests}`);
  }
}

export const cacheMonitor = new CacheMonitor();

// Auto-log stats every 5 minutes in development
if (process.env.NODE_ENV === 'development') {
  setInterval(() => {
    const stats = cacheMonitor.getStats();
    if (stats.totalRequests > 0) {
      cacheMonitor.logStats();
    }
  }, 5 * 60 * 1000);
}
