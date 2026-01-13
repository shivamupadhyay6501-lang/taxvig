# 🚀 Deploy TaxVig to Netlify

## ⚠️ Warning
Next.js apps work better on Vercel, but Netlify bhi kaam karega with some limitations:
- Middleware support limited hai
- Image optimization manually setup karna padega
- Edge functions experimental hain

## Step 1: Install Netlify CLI

```bash
npm install -g netlify-cli
```

## Step 2: Login

```bash
netlify login
```

## Step 3: Initialize

```bash
netlify init
```

Follow prompts:
- Create & configure a new site? **Y**
- Team? **Your team**
- Site name? **taxvig** (ya jo bhi naam)
- Build command? **npm run build**
- Publish directory? **.next**

## Step 4: Add Environment Variables

Netlify dashboard me jao ya CLI se:

```bash
netlify env:set DATABASE_URL "your_neon_url"
netlify env:set NEXTAUTH_SECRET "your_secret"
netlify env:set NEXTAUTH_URL "https://taxvig.netlify.app"
netlify env:set EMAIL_SERVER_HOST "smtp.gmail.com"
netlify env:set EMAIL_SERVER_PORT "587"
netlify env:set EMAIL_SERVER_USER "your-email@gmail.com"
netlify env:set EMAIL_SERVER_PASSWORD "your_app_password"
netlify env:set EMAIL_FROM "your-email@gmail.com"
netlify env:set GOOGLE_CLIENT_ID "your_client_id"
netlify env:set GOOGLE_CLIENT_SECRET "your_client_secret"
netlify env:set R2_ACCOUNT_ID "your_account_id"
netlify env:set R2_ACCESS_KEY_ID "your_access_key"
netlify env:set R2_SECRET_ACCESS_KEY "your_secret_key"
netlify env:set R2_BUCKET_NAME "taxvig-files"
netlify env:set R2_PUBLIC_URL "https://your-bucket.r2.dev"
```

## Step 5: Deploy

```bash
netlify deploy --prod
```

## Step 6: Update Google OAuth

Google Cloud Console me:
1. **Credentials** → Your OAuth client
2. **Authorized redirect URIs** me add karo:
   ```
   https://taxvig.netlify.app/api/auth/callback/google
   ```

## ✅ Done!

Site live: `https://taxvig.netlify.app`

## Issues & Fixes

### Issue: API routes not working
**Fix:** Check `netlify.toml` configuration

### Issue: Images not optimizing
**Fix:** Use `next/image` with `unoptimized` prop or setup Cloudinary

### Issue: Middleware not working
**Fix:** Netlify has limited middleware support - consider Vercel

## Recommendation

**Seriously bhai, Vercel use karo for Next.js apps.** It's made by the same team and everything works out of the box.

Netlify is great for:
- Static sites
- React apps (non-Next.js)
- Gatsby sites

But for Next.js with:
- API routes
- Middleware
- Image optimization
- Edge functions

**Vercel >> Netlify**
