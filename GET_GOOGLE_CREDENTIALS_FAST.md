# Get Google OAuth Credentials - 5 Minutes! ⚡

## Step 1: Open Google Cloud Console
👉 https://console.cloud.google.com

## Step 2: Create Project (1 min)
1. Click project dropdown at top
2. Click **"NEW PROJECT"**
3. Name: **TaxVig**
4. Click **"CREATE"**
5. Wait 10 seconds, select the project

## Step 3: Enable Google+ API (30 sec)
1. Search bar: type **"Google+ API"**
2. Click on it
3. Click **"ENABLE"**

## Step 4: Configure OAuth Consent (2 min)
1. Left menu → **"APIs & Services"** → **"OAuth consent screen"**
2. Select **"External"**
3. Click **"CREATE"**
4. Fill ONLY these (rest skip):
   - App name: **TaxVig**
   - User support email: **your-email@gmail.com**
   - Developer email: **your-email@gmail.com**
5. Click **"SAVE AND CONTINUE"**
6. Click **"SAVE AND CONTINUE"** (skip Scopes)
7. **Add Test Users:**
   - Click **"+ ADD USERS"**
   - Add your email
   - Click **"ADD"**
8. Click **"SAVE AND CONTINUE"**
9. Click **"BACK TO DASHBOARD"**

## Step 5: Create OAuth Client ID (1 min)
1. Left menu → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. Application type: **"Web application"**
4. Name: **TaxVig Web**
5. **Authorized redirect URIs:**
   - Click **"+ ADD URI"**
   - Paste: `https://ybsmncsploltvlrhimwl.supabase.co/auth/v1/callback`
6. Click **"CREATE"**

## Step 6: Copy Credentials
You'll see popup with:
- **Client ID**: `123456-abc.apps.googleusercontent.com`
- **Client Secret**: `GOCSPX-abc123xyz`

**Copy both!**

## Step 7: Add to Supabase
1. Go back to Supabase → Authentication → Providers → Google
2. Paste **Client ID** in "Client IDs" field
3. Paste **Client Secret** in "Client Secret" field
4. Click **"Save"**

## Done! 🎉

Now test:
```bash
npm run dev
```

Go to: http://localhost:3000/auth/supabase-signin

Click "Sign in with Google" → Works! 🚀

---

## For Production:
When deploying, add production redirect URI:
- `https://yourdomain.com/auth/callback`

Same credentials work everywhere!

---

## Quick Copy-Paste:

**Supabase Callback URL:**
```
https://ybsmncsploltvlrhimwl.supabase.co/auth/v1/callback
```

**For localhost testing, also add:**
```
http://localhost:3000/auth/callback
```

That's it! Professional Google OAuth in 5 minutes! ⚡
