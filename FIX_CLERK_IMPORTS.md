# 🔧 Fix Clerk Imports - Replace with NextAuth

## Problem
Build fail ho raha hai kyunki Clerk imports abhi bhi code me hain.

## Quick Fix Script

Run this to replace all Clerk imports:

```bash
# Windows PowerShell
cd taxvig

# Replace in all API route files
(Get-Content "app/api/clients/route.ts") -replace "import { auth, currentUser } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/clients/route.ts"

(Get-Content "app/api/clients/[id]/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/clients/[id]/route.ts"

(Get-Content "app/api/clients/[id]/details/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/clients/[id]/details/route.ts"

(Get-Content "app/api/clients/[id]/history/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/clients/[id]/history/route.ts"

(Get-Content "app/api/clients/find-by-gstin/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/clients/find-by-gstin/route.ts"

(Get-Content "app/api/custom-keywords/route.ts") -replace "import { auth, currentUser } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/custom-keywords/route.ts"

(Get-Content "app/api/custom-keywords/[id]/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/custom-keywords/[id]/route.ts"

(Get-Content "app/api/dashboard/route.ts") -replace "import { auth, currentUser } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/dashboard/route.ts"

(Get-Content "app/api/period-data/route.ts") -replace "import { auth, currentUser } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/period-data/route.ts"

(Get-Content "app/api/period-data/[clientId]/[period]/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/period-data/[clientId]/[period]/route.ts"

(Get-Content "app/api/period-data/[clientId]/[period]/results/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/period-data/[clientId]/[period]/results/route.ts"

(Get-Content "app/api/period-data/[clientId]/[period]/clear-raw/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/period-data/[clientId]/[period]/clear-raw/route.ts"

(Get-Content "app/api/r2-presigned-url/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/presigned-url/route.ts"

(Get-Content "app/api/reconciliation-settings/route.ts") -replace "import { auth, currentUser } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/reconciliation-settings/route.ts"

(Get-Content "app/api/saved-mappings/route.ts") -replace "import { auth, currentUser } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/saved-mappings/route.ts"

(Get-Content "app/api/migrate-results-url/route.ts") -replace "import { auth } from '@clerk/nextjs/server';", "import { auth } from '@/lib/auth';" | Set-Content "app/api/migrate-results-url/route.ts"
```

## OR Manual Fix (Easier!)

I'll do it for you with file replacements...
