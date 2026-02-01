# 🔍 Debug Vercel Auth Configuration Error

## Problem
Environment variables are all correct, but still getting Configuration error.

## Most Likely Causes

### 1. Database Connection Issue (90% chance)
The PostgreSQL adapter might be failing to connect to Neon.

### 2. Missing Database Tables (80% chance)
The `users`, `accounts`, `sessions` tables might not exist in production database.

### 3. Adapter Issue (50% chance)
The `@auth/pg-adapter` might have compatibility issues.

## Quick Fixes to Try

### Fix 1: Check Vercel Function Logs (DO THIS FIRST)

1. Go to: https://vercel.com/dashboard
2. Select your project
3. Go to **Deployments** tab
4. Click on latest deployment
5. Click **View Function Logs**
6. Look for errors related to:
   - Database connection
   - Missing tables
   - Adapter errors

### Fix 2: Verify Database Tables Exist

Run this in your Neon SQL Editor:

```sql
-- Check if NextAuth tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'accounts', 'sessions', 'verification_tokens');
```

If tables are missing, run this:

```sql
-- Create NextAuth tables for pg-adapter
CREATE TABLE IF NOT EXISTS verification_token (
  identifier TEXT NOT NULL,
  expires TIMESTAMPTZ NOT NULL,
  token TEXT NOT NULL,
  PRIMARY KEY (identifier, token)
);

CREATE TABLE IF NOT EXISTS accounts (
  id SERIAL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  type VARCHAR(255) NOT NULL,
  provider VARCHAR(255) NOT NULL,
  "providerAccountId" VARCHAR(255) NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at BIGINT,
  id_token TEXT,
  scope TEXT,
  session_state TEXT,
  token_type TEXT,
  UNIQUE(provider, "providerAccountId")
);

CREATE TABLE IF NOT EXISTS sessions (
  id SERIAL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  expires TIMESTAMPTZ NOT NULL,
  "sessionToken" VARCHAR(255) NOT NULL UNIQUE
);

-- Make sure users table has correct structure
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS image TEXT;
```

### Fix 3: Simplify Auth Config (Temporary)

Try using JWT-only mode (no database adapter) temporarily:

Edit `taxvig/auth.ts`:

```typescript
import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// TEMPORARY: Remove adapter to test
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  // adapter: PostgresAdapter(pool), // COMMENTED OUT
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
});
```

This will make Google OAuth work without database (users won't be saved, but you can test).

### Fix 4: Add Debug Logging

Edit `taxvig/auth.ts` to add logging:

```typescript
import NextAuth from 'next-auth';
import { authConfig } from './auth.config';
import PostgresAdapter from '@auth/pg-adapter';
import { Pool } from '@neondatabase/serverless';

console.log('🔍 Auth Debug:', {
  hasDbUrl: !!process.env.DATABASE_URL,
  hasNextAuthSecret: !!process.env.NEXTAUTH_SECRET,
  hasGoogleId: !!process.env.GOOGLE_CLIENT_ID,
  hasGoogleSecret: !!process.env.GOOGLE_CLIENT_SECRET,
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PostgresAdapter(pool),
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  debug: true, // Enable debug mode
});
```

### Fix 5: Check Database Connection

Add this test endpoint to verify database works:

Create `taxvig/app/api/test-db/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import { sql } from '@/lib/neon';

export async function GET() {
  try {
    const result = await sql`SELECT NOW() as time`;
    return NextResponse.json({ 
      success: true, 
      time: result[0].time,
      message: 'Database connected!' 
    });
  } catch (error: any) {
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}
```

Then visit: `https://taxvig.vercel.app/api/test-db`

## Most Common Issue: Missing Accounts Table

The `accounts` table is CRITICAL for Google OAuth. If it doesn't exist, you'll get Configuration error.

Run this SQL in Neon:

```sql
-- Check if accounts table exists
SELECT * FROM accounts LIMIT 1;
```

If error, create it:

```sql
CREATE TABLE accounts (
  id SERIAL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  type VARCHAR(255) NOT NULL,
  provider VARCHAR(255) NOT NULL,
  "providerAccountId" VARCHAR(255) NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at BIGINT,
  id_token TEXT,
  scope TEXT,
  session_state TEXT,
  token_type TEXT,
  UNIQUE(provider, "providerAccountId")
);

-- Add foreign key to users
ALTER TABLE accounts 
ADD CONSTRAINT accounts_userId_fkey 
FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE;
```

## Quick Test Without Database

To test if it's a database issue, temporarily remove the adapter:

1. Edit `auth.ts`
2. Comment out the adapter line
3. Redeploy
4. Try Google sign in
5. If it works = database issue
6. If still fails = something else

## What to Check in Vercel Logs

Look for these error messages:

**Database Connection Error:**
```
Error: connect ECONNREFUSED
Error: getaddrinfo ENOTFOUND
```

**Missing Table Error:**
```
Error: relation "accounts" does not exist
Error: relation "sessions" does not exist
```

**Adapter Error:**
```
Error: Adapter error
Error: Cannot read properties of undefined
```

## Action Plan

1. ✅ Check Vercel Function Logs (most important!)
2. ✅ Verify database tables exist
3. ✅ Test database connection with `/api/test-db`
4. ✅ Try without adapter (temporary)
5. ✅ Add debug logging
6. ✅ Check for specific error messages

## Report Back

Tell me:
1. What do Vercel logs say?
2. Do the database tables exist?
3. Does `/api/test-db` work?
4. Does it work without adapter?

This will help me pinpoint the exact issue!
