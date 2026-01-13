# ✅ NextAuth Setup Checklist

Copy-paste friendly guide!

---

## 1️⃣ Database Migration (2 minutes)

**Option A: Neon Dashboard (Easiest)**
1. Open: https://console.neon.tech
2. Select your project → SQL Editor
3. Copy entire content from `nextauth-schema.sql`
4. Paste and click "Run"
5. ✅ Done!

**Option B: Command Line**
```bash
psql "postgresql://neondb_owner:npg_IjkoK6Zl5fCq@ep-shiny-frost-a18k1uov-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require" -f nextauth-schema.sql
```

---

## 2️⃣ Google OAuth Setup (5 minutes)

### Quick Steps:
1. **Open:** https://console.cloud.google.com
2. **Create project:** "TaxVig"
3. **Enable API:** Search "Google+ API" → Enable
4. **Create credentials:**
   - APIs & Services → Credentials
   - Create OAuth Client ID
   - Type: Web application
   - Redirect URI: `http://localhost:3000/api/auth/callback/google`
5. **Copy credentials** and paste in `.env.local`:

```env
GOOGLE_CLIENT_ID="123456-abc.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-abc123xyz"
```

**Detailed guide:** See `GOOGLE_OAUTH_SETUP.md`

---

## 3️⃣ Gmail App Password (3 minutes)

### Quick Steps:
1. **Enable 2FA:** https://myaccount.google.com/security
2. **Generate password:** https://myaccount.google.com/apppasswords
3. **Copy 16-char password** and paste in `.env.local`:

```env
EMAIL_SERVER_USER="youremail@gmail.com"
EMAIL_SERVER_PASSWORD="abcdefghijklmnop"
```

**Detailed guide:** See `GOOGLE_OAUTH_SETUP.md`

---

## 4️⃣ Verify .env.local

Your `.env.local` should have:

```env
# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="2O/0DQQ93xR+JFYuA2gH/pANZRZ0EBQr5JMxij2RlaA="

# Google OAuth
GOOGLE_CLIENT_ID="your-actual-client-id"
GOOGLE_CLIENT_SECRET="your-actual-secret"

# Email
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER="your-email@gmail.com"
EMAIL_SERVER_PASSWORD="your-app-password"
EMAIL_FROM="noreply@taxvig.com"
```

---

## 5️⃣ Test Everything

```bash
npm run dev
```

### Test Signup:
1. Go to: http://localhost:3000/auth/signup
2. Fill form → Submit
3. Check email inbox
4. Click verification link
5. Sign in!

### Test Google OAuth:
1. Go to: http://localhost:3000/auth/signin
2. Click "Continue with Google"
3. Select account
4. Should redirect to dashboard!

---

## 🎉 Done!

If everything works:
- ✅ Email signup with verification
- ✅ Google OAuth instant login
- ✅ No "Development Mode" badge
- ✅ Professional UI
- ✅ Secure authentication

---

## 🆘 Troubleshooting

**"Invalid credentials" error:**
- Check Google Client ID/Secret are correct
- Check redirect URI matches exactly

**Email not sending:**
- Check Gmail app password (no spaces!)
- Check 2FA is enabled
- Try different Gmail account

**Database error:**
- Run migration SQL again
- Check DATABASE_URL is correct

**Still stuck?**
Check detailed guides:
- `GOOGLE_OAUTH_SETUP.md` - Google setup
- `NEXTAUTH_SETUP.md` - Full NextAuth docs
- `RUN_THIS_FIRST.md` - Quick start

---

## For Production (Later):

When deploying to Vercel:
1. Add production redirect URI in Google Console:
   - `https://yourdomain.com/api/auth/callback/google`
2. Update `NEXTAUTH_URL` in Vercel env vars:
   - `NEXTAUTH_URL=https://yourdomain.com`
3. Keep same Google credentials
4. Keep same email settings

That's it!
