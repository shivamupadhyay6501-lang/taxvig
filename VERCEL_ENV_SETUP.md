# ⚙️ Vercel Environment Variables Setup

## Upload complete hone ke baad yeh karo:

### 1. Vercel Dashboard pe jao
https://vercel.com/dashboard → **taxvig** project select karo

### 2. Settings → Environment Variables

**Add these one by one:**

```bash
# Database
DATABASE_URL = postgresql://neondb_owner:npg_IjkoK6Zl5fCq@ep-shiny-frost-a18k1uov-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&connect_timeout=30&pool_timeout=30&statement_timeout=30000

NEXT_PUBLIC_DATABASE_URL = postgresql://neondb_owner:npg_IjkoK6Zl5fCq@ep-shiny-frost-a18k1uov-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&connect_timeout=30&pool_timeout=30&statement_timeout=30000

# NextAuth (IMPORTANT: Update NEXTAUTH_URL after first deploy!)
NEXTAUTH_SECRET = 2O/0DQQ93xR+JFYuA2gH/pANZRZ0EBQr5JMxij2RlaA=
NEXTAUTH_URL = https://taxvig.vercel.app

# Google OAuth
GOOGLE_CLIENT_ID = 88449724422-g1m4aqjtcf81iqekobfsgof769brjil7.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET = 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

# Email (Gmail)
EMAIL_SERVER_HOST = smtp.gmail.com
EMAIL_SERVER_PORT = 587
EMAIL_SERVER_USER = ushubham093@gmail.com
EMAIL_SERVER_PASSWORD = wuvvlvvaojnsyzza
EMAIL_FROM = noreply@taxvig.com

# Cloudflare R2
R2_ACCOUNT_ID = 09f855ac9a499b9d0b63529456987ffa
R2_ACCESS_KEY_ID = 6c9ad69562a53f21827af6ba595606b2
R2_SECRET_ACCESS_KEY = f4fc20e4d6c421f06b0bdd554095cdae463ec174443fb06e567079f08b2c9533
R2_BUCKET_NAME = taxvig
R2_ENDPOINT = https://09f855ac9a499b9d0b63529456987ffa.r2.cloudflarestorage.com

# Supabase
NEXT_PUBLIC_SUPABASE_URL = https://ybsmncsploltvlrhimwl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlic21uY3NwbG9sdHZscmhpbXdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyMjQ0NjAsImV4cCI6MjA4MzgwMDQ2MH0.g_uSl_kubJ6yig7C5l0nSXh1SqXzE_EqySMOt28GKUo
SUPABASE_SERVICE_ROLE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlic21uY3NwbG9sdHZscmhpbXdsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODIyNDQ2MCwiZXhwIjoyMDgzODAwNDYwfQ.DxQ3Kz7zudc-3b0brPVYiLmYW9AWf2hCEGLqYAOCvh0
```

### 3. Environment Selection
Har variable ke liye select karo:
- ✅ Production
- ✅ Preview
- ✅ Development

### 4. Save & Redeploy

Variables add karne ke baad:
1. **Deployments** tab pe jao
2. Latest deployment pe **⋯** (three dots) click karo
3. **Redeploy** select karo

### 5. Update Google OAuth Redirect URI

Google Cloud Console me jao:
1. https://console.cloud.google.com/apis/credentials
2. OAuth client select karo
3. **Authorized redirect URIs** me add karo:
   ```
   https://taxvig.vercel.app/api/auth/callback/google
   ```
4. Save karo

### 6. Test Mobile Verification!

1. Mobile se signup karo: `https://taxvig.vercel.app/auth/signup`
2. Email check karo
3. Verification link ab mobile pe kaam karega! 🎉

## ✅ Checklist

- [ ] Upload complete
- [ ] All environment variables added
- [ ] Redeployed
- [ ] Google OAuth redirect URI updated
- [ ] Mobile verification tested

## Troubleshooting

### Build failed?
- Check environment variables spelling
- Make sure all variables are added
- Check build logs in Vercel dashboard

### Email links still showing localhost?
- Update `NEXTAUTH_URL` to your Vercel URL
- Redeploy

### Google OAuth not working?
- Add Vercel URL to Google OAuth redirect URIs
- Wait 5 minutes for Google to update
