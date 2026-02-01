# 🔧 Fix Redirect URI Mismatch - URGENT

## Error
```
Error 400: redirect_uri_mismatch
redirect_uri=http://taxvig.vercel.app/api/auth/callback/google
```

## Problem
Your Vercel URL is not registered in Google OAuth credentials.

## Fix (2 Minutes)

### Step 1: Go to Google Cloud Console
1. Visit: https://console.cloud.google.com/apis/credentials
2. Find your OAuth 2.0 Client ID (the one you're using)
3. Click on it to edit

### Step 2: Add Vercel URLs

#### Authorized JavaScript origins:
Add these:
```
https://taxvig.vercel.app
http://taxvig.vercel.app
```

#### Authorized redirect URIs:
Add these:
```
https://taxvig.vercel.app/api/auth/callback/google
http://taxvig.vercel.app/api/auth/callback/google
```

### Step 3: Save
Click **SAVE** button at the bottom

### Step 4: Wait (Important!)
- Changes take 5-10 minutes to propagate
- Don't test immediately
- Wait 10 minutes, then try again

## If You Have Custom Domain

If your Vercel app has a custom domain (like `app.taxvig.com`):

#### Authorized JavaScript origins:
```
https://app.taxvig.com
https://www.taxvig.com
https://taxvig.vercel.app
```

#### Authorized redirect URIs:
```
https://app.taxvig.com/api/auth/callback/google
https://www.taxvig.com/api/auth/callback/google
https://taxvig.vercel.app/api/auth/callback/google
```

## Complete List of URLs to Add

For maximum compatibility, add ALL of these:

### JavaScript Origins:
```
http://localhost:3000
https://localhost:3000
http://taxvig.vercel.app
https://taxvig.vercel.app
https://your-custom-domain.com (if you have one)
```

### Redirect URIs:
```
http://localhost:3000/api/auth/callback/google
https://localhost:3000/api/auth/callback/google
http://taxvig.vercel.app/api/auth/callback/google
https://taxvig.vercel.app/api/auth/callback/google
https://your-custom-domain.com/api/auth/callback/google (if you have one)
```

## After Adding URLs

1. ✅ Click SAVE in Google Console
2. ⏳ Wait 10 minutes for changes to propagate
3. 🔄 Clear browser cache (Ctrl+Shift+Delete)
4. 🧪 Test in incognito window
5. 🎉 Should work!

## Verify Your Setup

Check these in Google Console:

**OAuth consent screen:**
- ✅ Publishing status: "In production"
- ✅ Verification status: "Not required" (you have this!)

**Credentials:**
- ✅ All your domains added
- ✅ All redirect URIs added
- ✅ Saved successfully

## Test Again

After 10 minutes:
1. Open incognito window
2. Go to: https://taxvig.vercel.app
3. Click "Sign in with Google"
4. Should work now! ✅

## Common Mistakes

❌ **Mistake 1:** Forgetting `https://` or `http://`
✅ **Fix:** Add both HTTP and HTTPS versions

❌ **Mistake 2:** Testing immediately after saving
✅ **Fix:** Wait 10 minutes for Google to propagate changes

❌ **Mistake 3:** Wrong redirect URI format
✅ **Fix:** Must be exactly: `https://domain.com/api/auth/callback/google`

❌ **Mistake 4:** Using wrong OAuth client
✅ **Fix:** Make sure you're editing the correct client ID

## Screenshot Guide

Your Google Console should look like this:

**Authorized JavaScript origins:**
```
https://taxvig.vercel.app
http://localhost:3000
```

**Authorized redirect URIs:**
```
https://taxvig.vercel.app/api/auth/callback/google
http://localhost:3000/api/auth/callback/google
```

## Environment Variables Check

Make sure your Vercel environment variables are set:

```env
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-secret
NEXTAUTH_URL=https://taxvig.vercel.app
NEXTAUTH_SECRET=your-secret-key
```

## If Still Not Working

1. Double-check the Client ID in Vercel matches Google Console
2. Make sure you saved changes in Google Console
3. Wait full 10 minutes
4. Clear all browser cache
5. Try different browser
6. Check Vercel logs for errors

## Success Checklist

- [ ] Added Vercel URL to JavaScript origins
- [ ] Added redirect URI to Google Console
- [ ] Clicked SAVE in Google Console
- [ ] Waited 10 minutes
- [ ] Cleared browser cache
- [ ] Tested in incognito
- [ ] Sign in works! 🎉

---

**Quick Action:** Go to Google Console NOW and add those URLs!
