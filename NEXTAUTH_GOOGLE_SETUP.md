# NextAuth Google OAuth - 5 Minutes Setup! 🚀

## Step 1: Open Google Cloud Console
👉 **https://console.cloud.google.com**

---

## Step 2: Create New Project (1 min)
1. Click **project dropdown** at top (next to "Google Cloud")
2. Click **"NEW PROJECT"**
3. Project name: **TaxVig**
4. Click **"CREATE"**
5. Wait 10 seconds
6. **Select the project** from dropdown

---

## Step 3: Enable Google+ API (30 sec)
1. In search bar at top, type: **"Google+ API"**
2. Click on **"Google+ API"**
3. Click **"ENABLE"** button
4. Wait for it to enable

---

## Step 4: Configure OAuth Consent Screen (2 min)

### 4a. Start Configuration
1. Click hamburger menu (☰) → **"APIs & Services"** → **"OAuth consent screen"**
2. Select **"External"** (for public use)
3. Click **"CREATE"**

### 4b. App Information
Fill ONLY these fields:
- **App name:** `TaxVig`
- **User support email:** `your-email@gmail.com` (select from dropdown)
- **Developer contact email:** `your-email@gmail.com`

Click **"SAVE AND CONTINUE"**

### 4c. Scopes (Skip)
Click **"SAVE AND CONTINUE"** (don't add anything)

### 4d. Test Users (Important!)
1. Click **"+ ADD USERS"**
2. Add your email: `your-email@gmail.com`
3. Click **"ADD"**
4. Click **"SAVE AND CONTINUE"**

### 4e. Summary
Click **"BACK TO DASHBOARD"**

---

## Step 5: Create OAuth Client ID (1 min)

### 5a. Go to Credentials
1. Left menu → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** (at top)
3. Select **"OAuth client ID"**

### 5b. Configure Client
1. **Application type:** Select **"Web application"**
2. **Name:** `TaxVig Web Client`

### 5c. Add Redirect URIs (IMPORTANT!)
**Authorized JavaScript origins:**
- Click **"+ ADD URI"**
- Add: `http://localhost:3000`

**Authorized redirect URIs:**
- Click **"+ ADD URI"**
- Add: `http://localhost:3000/api/auth/callback/google`

### 5d. Create
Click **"CREATE"**

---

## Step 6: Copy Your Credentials

You'll see a popup with:

```
Client ID: 
123456789-abcdefghijk.apps.googleusercontent.com

Client Secret:
GOCSPX-abc123xyz789
```

**COPY BOTH!** Keep them safe.

---

## Step 7: Add to .env.local

Open `taxvig/.env.local` and update:

```env
GOOGLE_CLIENT_ID="123456789-abcdefghijk.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-abc123xyz789"
```

Replace with your actual values!

---

## Step 8: Run Database Migration

Open Neon Dashboard and run this SQL:

```sql
-- Already in nextauth-schema.sql file
-- Just run it in Neon SQL Editor
```

Or via command line:
```bash
psql "your-neon-connection-string" -f nextauth-schema.sql
```

---

## Step 9: Test It! 🎉

```bash
npm run dev
```

Go to: **http://localhost:3000/auth/signin**

Click **"Continue with Google"** → Should work!

---

## For Production (Later):

When deploying to Vercel:

1. Go back to Google Cloud Console → Credentials → Your OAuth Client
2. **Add production URIs:**
   - JavaScript origins: `https://yourdomain.com`
   - Redirect URI: `https://yourdomain.com/api/auth/callback/google`
3. Update `.env` on Vercel with same credentials

---

## Troubleshooting:

**"redirect_uri_mismatch" error:**
- Check redirect URI is exactly: `http://localhost:3000/api/auth/callback/google`
- No trailing slash!

**"Access blocked" error:**
- Add your email as test user in OAuth consent screen

**"Invalid client" error:**
- Check Client ID and Secret are correct in .env.local
- Restart dev server after changing .env

---

## Quick Reference:

**Redirect URI for NextAuth:**
```
Development: http://localhost:3000/api/auth/callback/google
Production: https://yourdomain.com/api/auth/callback/google
```

**Testing Mode:**
- Works for up to 100 test users
- Perfect for MVP!
- No verification needed

**Production Mode (later):**
- Need to verify app with Google
- Submit privacy policy & terms
- Takes 1-7 days

---

That's it! Professional Google OAuth in 5 minutes! 🚀
