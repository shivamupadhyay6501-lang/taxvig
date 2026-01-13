# 🚀 Deploy TaxVig to Vercel (Professional Setup)

## Why Deploy?
- **Mobile verification will work** - Real domain instead of localhost
- **Professional email links** - https://your-app.vercel.app
- **Free hosting** - Vercel ka free tier kaafi hai
- **Auto SSL** - HTTPS automatically milega

## Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

## Step 2: Login to Vercel

```bash
vercel login
```

## Step 3: Deploy

```bash
cd taxvig
vercel
```

Follow prompts:
- Set up and deploy? **Y**
- Which scope? **Your account**
- Link to existing project? **N**
- Project name? **taxvig** (ya jo bhi naam chahiye)
- Directory? **./** (press Enter)
- Override settings? **N**

## Step 4: Add Environment Variables

Vercel dashboard me jao: https://vercel.com/dashboard

1. Apni project select karo
2. **Settings** → **Environment Variables** pe jao
3. Yeh sab add karo:

### Database
```
DATABASE_URL=your_neon_database_url
```

### NextAuth
```
NEXTAUTH_SECRET=your_secret_key_here
NEXTAUTH_URL=https://your-app.vercel.app
```

### Email (Gmail)
```
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your_app_password
EMAIL_FROM=your-email@gmail.com
```

### Google OAuth
```
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Cloudflare R2
```
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=taxvig-files
R2_PUBLIC_URL=https://your-bucket.r2.dev
```

## Step 5: Update Google OAuth Redirect URIs

Google Cloud Console me jao:
1. **APIs & Services** → **Credentials**
2. Apna OAuth client select karo
3. **Authorized redirect URIs** me add karo:
   ```
   https://your-app.vercel.app/api/auth/callback/google
   ```

## Step 6: Redeploy

```bash
vercel --prod
```

## ✅ Done!

Ab mobile pe email verification link kaam karega:
- ❌ Before: `http://localhost:3000/auth/verify?token=...`
- ✅ After: `https://your-app.vercel.app/auth/verify?token=...`

## Testing

1. Mobile se signup karo
2. Email check karo
3. Verification link click karo
4. Mobile browser me open hoga aur kaam karega! 🎉

## Custom Domain (Optional)

Agar apna domain hai (like taxvig.com):
1. Vercel dashboard → **Settings** → **Domains**
2. Domain add karo
3. DNS settings update karo
4. `NEXTAUTH_URL` update karo production domain se

## Troubleshooting

### Email links still showing localhost?
- Check `NEXTAUTH_URL` in Vercel environment variables
- Redeploy: `vercel --prod`

### Google OAuth not working?
- Add Vercel URL to Google OAuth redirect URIs
- Wait 5 minutes for Google to update

### Database connection issues?
- Check `DATABASE_URL` is correct
- Neon database should allow connections from anywhere

## Local Development

Local testing ke liye:
```bash
npm run dev
```

Production testing ke liye Vercel URL use karo.
