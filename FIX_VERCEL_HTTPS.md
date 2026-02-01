# 🔥 URGENT FIX - Vercel HTTPS Issue

## Problem Identified

Your error shows:
```
redirect_uri=http://taxvig.vercel.app/api/auth/callback/google
                ^^^^
```

It's using **HTTP** instead of **HTTPS**!

## Root Cause

Your Vercel environment variable `NEXTAUTH_URL` is set to HTTP instead of HTTPS.

## Fix (3 Steps)

### Step 1: Go to Vercel Dashboard
1. Visit: https://vercel.com/dashboard
2. Select your `taxvig` project
3. Go to **Settings** → **Environment Variables**

### Step 2: Update NEXTAUTH_URL

Find `NEXTAUTH_URL` and change it to:

**WRONG (Current):**
```
NEXTAUTH_URL=http://taxvig.vercel.app
```

**CORRECT (Change to):**
```
NEXTAUTH_URL=https://taxvig.vercel.app
```

**Important:** Use `https://` NOT `http://`

### Step 3: Redeploy

After changing the environment variable:
1. Go to **Deployments** tab
2. Click on the latest deployment
3. Click **⋯** (three dots) → **Redeploy**
4. Wait for deployment to complete (~2 minutes)

## Google Console Settings

Make sure these are in your Google OAuth credentials:

**Authorized JavaScript origins:**
```
https://taxvig.vercel.app
https://localhost:3000
```

**Authorized redirect URIs:**
```
https://taxvig.vercel.app/api/auth/callback/google
https://localhost:3000/api/auth/callback/google
```

**Note:** Only HTTPS for production, HTTP only for localhost!

## Complete Environment Variables for Vercel

Set these in Vercel → Settings → Environment Variables:

```env
# NextAuth (MUST be HTTPS for production!)
NEXTAUTH_URL=https://taxvig.vercel.app
NEXTAUTH_SECRET=your-secret-key-min-32-chars

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-secret

# Database
DATABASE_URL=your-neon-connection-string

# R2 Storage
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your-key
R2_SECRET_ACCESS_KEY=your-secret
R2_BUCKET_NAME=taxvig
R2_PUBLIC_URL=https://your-r2-url.com
```

## Why This Happens

Vercel automatically provides HTTPS, but NextAuth needs to know the correct URL. If you set it to HTTP, NextAuth will generate HTTP redirect URIs, which Google rejects in production mode.

## Testing After Fix

1. Wait for Vercel deployment to complete
2. Clear browser cache (Ctrl+Shift+Delete)
3. Open incognito window
4. Go to: https://taxvig.vercel.app (with HTTPS!)
5. Click "Sign in with Google"
6. Should work now! ✅

## Common Mistakes

❌ **Mistake:** Using `http://` in NEXTAUTH_URL
✅ **Fix:** Always use `https://` for production

❌ **Mistake:** Forgetting to redeploy after changing env vars
✅ **Fix:** Always redeploy after env variable changes

❌ **Mistake:** Testing immediately after deployment
✅ **Fix:** Wait 2-3 minutes for changes to propagate

## Verification Checklist

- [ ] NEXTAUTH_URL uses `https://` (not `http://`)
- [ ] Google Console has HTTPS redirect URI
- [ ] Vercel environment variables saved
- [ ] Redeployed the app
- [ ] Waited 2-3 minutes
- [ ] Cleared browser cache
- [ ] Tested in incognito
- [ ] Sign in works! 🎉

## If You Have Custom Domain

If you're using a custom domain (like `app.taxvig.com`):

**Vercel Environment Variable:**
```
NEXTAUTH_URL=https://app.taxvig.com
```

**Google Console Redirect URIs:**
```
https://app.taxvig.com/api/auth/callback/google
https://taxvig.vercel.app/api/auth/callback/google
```

## Quick Debug

To check what URL NextAuth is using:

1. Open browser console (F12)
2. Try to sign in
3. Look at the redirect URL in the error
4. If it shows `http://`, your NEXTAUTH_URL is wrong
5. If it shows `https://`, check Google Console settings

## Success Indicators

✅ Redirect URL shows `https://` (not `http://`)
✅ No "redirect_uri_mismatch" error
✅ Google sign-in screen appears
✅ User can sign in successfully

---

**Action Required NOW:**
1. Go to Vercel Dashboard
2. Change NEXTAUTH_URL to HTTPS
3. Redeploy
4. Test again in 3 minutes
