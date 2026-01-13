import { neon, neonConfig } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

// Try to use WebSocket if available (better for some networks)
if (typeof WebSocket !== 'undefined') {
  neonConfig.webSocketConstructor = WebSocket;
}

// Configure with longer timeout for cold starts
const sql = neon(connectionString, {
  fetchOptions: {
    cache: 'no-store',
  },
  fullResults: false,
  arrayMode: false,
});

// Wrapper with retry logic and longer delays for cold starts
export async function executeQuery<T = any>(
  queryFn: () => Promise<T>,
  retries = 3 // Increased retries for network issues
): Promise<T> {
  let lastError;
  
  for (let i = 0; i <= retries; i++) {
    try {
      // Add timeout wrapper
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Query timeout after 20s')), 20000); // Increased to 20s
      });
      
      const result = await Promise.race([
        queryFn(),
        timeoutPromise
      ]) as T;
      
      return result;
    } catch (error: any) {
      lastError = error;
      
      // Log network errors
      if (error.code === 'ENOTFOUND' || error.message?.includes('getaddrinfo')) {
        console.error(`🌐 Network error (attempt ${i + 1}/${retries + 1}):`, error.message);
      }
      
      // Don't retry on auth errors or client errors
      if (error.status && error.status < 500) {
        throw error;
      }
      
      // For network/timeout errors, wait before retry
      if (i < retries) {
        const waitTime = error.code === 'ENOTFOUND' || error.message?.includes('getaddrinfo')
          ? 2000  // 2s for network errors
          : error.message?.includes('timeout') 
          ? 1000  // 1s for timeouts
          : 500;  // 0.5s for other errors
        
        console.log(`⚠️ Query retry ${i + 1}/${retries + 1} in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  console.error('❌ All retry attempts failed:', lastError?.message);
  throw lastError;
}

export { sql };
