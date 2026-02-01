# 🔧 Vercel Environment Variables - Complete Setup

## Current Issue

You're getting:
```
https://taxvig.vercel.app/auth/error?error=Configuration
```

This means one or more environment variables are missing or incorrect in Vercel.

## Required Environment Variables

Go to: **Vercel Dashboard → Your Project → Settings → Environment Variables**

Add ALL of these:

### 1. NextAuth Configuration (CRITICAL)
```env
NEXTAUTH_URL=https://taxvig.vercel.app
NEXTAUTH_SECRET=your-super-secret-key-minimum-32-characters-long
```

**How to generate NEXTAUTH_SECRET:**
```bash
# Run this in terminal:
openssl rand -base64 32
```

Or use this online: https://generate-secret.vercel.app/32

### 2. Google OAuth (CRITICAL)
```env
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-secret-key
```

Get these from: https://console.cloud.google.com/apis/credentials

### 3. Database (CRITICAL)
```env
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
```

Get this from your Neon dashboard: https://console.neon.tech

### 4. R2 Storage (CRITICAL)
```env
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your-r2-secret-access-key
R2_BUCKET_NAME=taxvig
R2_PUBLIC_URL=https://your-public-r2-url.com
```

Get these from Cloudflare R2 dashboard

## Step-by-Step Setup

### Step 1: Go to Vercel
1. Visit: https://vercel.com/dashboard
2. Click on your `taxvig` project
3. Go to **Settings** (top menu)
4. Click **Environment Variables** (left sidebar)

### Step 2: Add Each Variable

For each variable above:
1. Click **Add New**
2. **Key**: Enter the variable name (e.g., `NEXTAUTH_URL`)
3. **Value**: Enter the value
4. **Environments**: Select all three:
   - ✅ Production
   - ✅ Preview
   - ✅ Development
5. Click **Save**

### Step 3: Verify All Variables

Make sure you have ALL of these:
- [ ] NEXTAUTH_URL
- [ ] NEXTAUTH_SECRET
- [ ] GOOGLE_CLIENT_ID
- [ ] GOOGLE_CLIENT_SECRET
- [ ] DATABASE_URL
- [ ] R2_ENDPOINT
- [ ] R2_ACCESS_KEY_ID
- [ ] R2_SECRET_ACCESS_KEY
- [ ] R2_BUCKET_NAME
- [ ] R2_PUBLIC_URL

### Step 4: Redeploy

After adding all variables:
1. Go to **Deployments** tab
2. Click on latest deployment
3. Click **⋯** (three dots)
4. Click **Redeploy**
5. Wait 2-3 minutes

## How to Get Each Value

### NEXTAUTH_URL
```
https://taxvig.vercel.app
```
(Your Vercel deployment URL - MUST be HTTPS)

### NEXTAUTH_SECRET
Generate using:
```bash
openssl rand -base64 32
```
Or visit: https://generate-secret.vercel.app/32

Example output:
```
Xj8K9mP2nQ5rT7vW1yZ3aB4cD6eF8gH0iJ2kL4mN6oP8qR0sT2uV4wX6yZ8aB0c=
```

### GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click on your OAuth 2.0 Client ID
3. Copy **Client ID** and **Client secret**

### DATABASE_URL
1. Go to: https://console.neon.tech
2. Select your project
3. Click **Connection string**
4. Copy the full connection string

Example:
```
postgresql://user:password@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### R2 Variables
1. Go to: https://dash.cloudflare.com
2. Select **R2** from sidebar
3. Click on your bucket
4. Get the values from **Settings**

## Common Mistakes

### ❌ Mistake 1: Using HTTP instead of HTTPS
```env
NEXTAUTH_URL=http://taxvig.vercel.app  # WRONG!
```
✅ **Fix:**
```env
NEXTAUTH_URL=https://taxvig.vercel.app  # CORRECT!
```

### ❌ Mistake 2: Short NEXTAUTH_SECRET
```env
NEXTAUTH_SECRET=mysecret  # TOO SHORT!
```
✅ **Fix:** Must be at least 32 characters
```env
NEXTAUTH_SECRET=Xj8K9mP2nQ5rT7vW1yZ3aB4cD6eF8gH0iJ2kL4mN6oP8qR0sT2uV4wX6yZ8aB0c=
```

### ❌ Mistake 3: Missing Variables
Only adding some variables, not all
✅ **Fix:** Add ALL required variables

### ❌ Mistake 4: Not Redeploying
Adding variables but not redeploying
✅ **Fix:** Always redeploy after changing env vars

## Testing After Setup

1. Wait for deployment to complete (2-3 minutes)
2. Clear browser cache (Ctrl+Shift+Delete)
3. Open incognito window
4. Go to: https://taxvig.vercel.app
5. Click "Sign in with Google"
6. Should work without errors! ✅

## Debugging

### If still getting Configuration error:

1. **Check Vercel Logs:**
   - Go to Deployments → Latest → View Function Logs
   - Look for error messages

2. **Verify Environment Variables:**
   - Settings → Environment Variables
   - Make sure all are present
   - Check for typos

3. **Check Values:**
   - NEXTAUTH_URL must be HTTPS
   - NEXTAUTH_SECRET must be 32+ characters
   - GOOGLE_CLIENT_ID must end with `.apps.googleusercontent.com`
   - DATABASE_URL must start with `postgresql://`

4. **Redeploy Again:**
   - Sometimes takes 2 deployments for changes to take effect

## Quick Copy-Paste Template

Copy this and fill in your values:

```env
# NextAuth
NEXTAUTH_URL=https://taxvig.vercel.app
NEXTAUTH_SECRET=PASTE_YOUR_32_CHAR_SECRET_HERE

# Google OAuth
GOOGLE_CLIENT_ID=PASTE_YOUR_CLIENT_ID.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-PASTE_YOUR_SECRET

# Database
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require

# R2 Storage
R2_ENDPOINT=https://ACCOUNT_ID.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=PASTE_YOUR_KEY
R2_SECRET_ACCESS_KEY=PASTE_YOUR_SECRET
R2_BUCKET_NAME=taxvig
R2_PUBLIC_URL=https://YOUR_PUBLIC_URL.com
```

## Success Indicators

✅ No "Configuration" error
✅ Google sign-in works
✅ User is redirected to dashboard
✅ No 404 errors
✅ Data loads correctly

## Next Steps After Fix

Once sign-in works:
1. Test creating a client
2. Test uploading files
3. Test reconciliation
4. Invite real users
5. Monitor for errors

---

**Action Required:**
1. Go to Vercel Dashboard NOW
2. Add ALL environment variables
3. Redeploy
4. Wait 3 minutes
5. Test again
