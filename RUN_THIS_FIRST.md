# 🚀 Setup NextAuth - Run This First!

## Step 1: Run Database Migration

Copy this SQL and run in your **Neon Dashboard**:

1. Go to: https://console.neon.tech
2. Select your project
3. Click **"SQL Editor"**
4. Paste the SQL from `nextauth-schema.sql`
5. Click **"Run"**

Or run via command line:
```bash
psql "postgresql://neondb_owner:npg_IjkoK6Zl5fCq@ep-shiny-frost-a18k1uov-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require" -f nextauth-schema.sql
```

## Step 2: Setup Google OAuth

Follow the guide in `GOOGLE_OAUTH_SETUP.md` to get:
- Google Client ID
- Google Client Secret

Then update `.env.local` with the values.

## Step 3: Setup Gmail for Emails

Follow the Gmail section in `GOOGLE_OAUTH_SETUP.md` to get:
- Gmail App Password

Then update `.env.local` with your email and app password.

## Step 4: Restart Dev Server

```bash
npm run dev
```

## Step 5: Test!

Go to: http://localhost:3000/auth/signup

Try:
1. Sign up with email → Check inbox → Verify
2. Sign in with verified account
3. Click "Continue with Google"

All done! 🎉

---

## Current Status:

✅ NextAuth installed
✅ Database schema ready
✅ Auth UI created
✅ Email verification ready
✅ Google OAuth ready
✅ Environment variables added

❌ Need to run SQL migration
❌ Need Google OAuth credentials
❌ Need Gmail app password

Follow steps above to complete setup!
