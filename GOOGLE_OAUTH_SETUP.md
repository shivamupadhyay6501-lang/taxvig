# Google OAuth Setup - Step by Step 🔐

## Step 1: Go to Google Cloud Console
👉 **Open:** https://console.cloud.google.com

## Step 2: Create/Select Project
1. Click dropdown at top (next to "Google Cloud")
2. Click "NEW PROJECT"
3. Project name: **TaxVig**
4. Click "CREATE"
5. Wait 10 seconds, then select the project

## Step 3: Enable Google+ API
1. In search bar, type: **"Google+ API"**
2. Click on "Google+ API"
3. Click **"ENABLE"** button
4. Wait for it to enable

## Step 4: Create OAuth Credentials
1. Click hamburger menu (☰) → **"APIs & Services"** → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** at top
3. Select **"OAuth client ID"**

## Step 5: Configure OAuth Consent Screen (if asked)
1. Click **"CONFIGURE CONSENT SCREEN"**
2. Select **"External"** (for testing)
3. Click **"CREATE"**
4. Fill in:
   - App name: **TaxVig**
   - User support email: **your-email@gmail.com**
   - Developer contact: **your-email@gmail.com**
5. Click **"SAVE AND CONTINUE"**
6. Skip "Scopes" → Click **"SAVE AND CONTINUE"**
7. Add test users:
   - Click **"+ ADD USERS"**
   - Add your email
   - Click **"ADD"**
8. Click **"SAVE AND CONTINUE"**
9. Click **"BACK TO DASHBOARD"**

## Step 6: Create OAuth Client ID
1. Go back to **"Credentials"** tab
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. Application type: **"Web application"**
4. Name: **TaxVig Web Client**
5. **Authorized JavaScript origins:**
   - Click **"+ ADD URI"**
   - Add: `http://localhost:3000`
6. **Authorized redirect URIs:**
   - Click **"+ ADD URI"**
   - Add: `http://localhost:3000/api/auth/callback/google`
7. Click **"CREATE"**

## Step 7: Copy Credentials
You'll see a popup with:
- **Client ID** (looks like: `123456789-abc.apps.googleusercontent.com`)
- **Client Secret** (looks like: `GOCSPX-abc123xyz`)

**Copy both and paste in `.env.local`:**
```env
GOOGLE_CLIENT_ID="paste-client-id-here"
GOOGLE_CLIENT_SECRET="paste-client-secret-here"
```

## Step 8: For Production (Later)
When deploying to Vercel/production:
1. Go back to OAuth client settings
2. Add production URIs:
   - JavaScript origins: `https://yourdomain.com`
   - Redirect URI: `https://yourdomain.com/api/auth/callback/google`
3. Update `.env.local` on Vercel with same credentials

---

## Gmail App Password Setup 📧

## Step 1: Enable 2-Factor Authentication
1. Go to: https://myaccount.google.com/security
2. Find **"2-Step Verification"**
3. Click **"GET STARTED"**
4. Follow steps to enable (use phone number)

## Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. If asked, sign in again
3. App name: **TaxVig**
4. Click **"Create"**
5. You'll see a 16-character password (like: `abcd efgh ijkl mnop`)

## Step 3: Add to .env.local
```env
EMAIL_SERVER_USER="your-email@gmail.com"
EMAIL_SERVER_PASSWORD="abcdefghijklmnop"  # Remove spaces!
EMAIL_FROM="noreply@taxvig.com"  # Can be any email
```

---

## Quick Test:
After setup, restart dev server:
```bash
npm run dev
```

Go to: http://localhost:3000/auth/signup
- Try signing up with email
- Check your inbox for verification email
- Try "Continue with Google" button

Done! 🎉
