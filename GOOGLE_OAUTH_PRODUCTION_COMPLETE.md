# 🚀 Google OAuth Production Setup - Complete Guide

## Step 1: Create Production OAuth Credentials

### 1.1 Go to Google Cloud Console
1. Visit: https://console.cloud.google.com/
2. Select your project (or create new one)
3. Go to **APIs & Services** → **Credentials**

### 1.2 Configure OAuth Consent Screen (PRODUCTION)
1. Click **OAuth consent screen** (left sidebar)
2. Select **External** (for public users)
3. Click **CREATE**

#### App Information:
- **App name**: TaxVig - GST Reconciliation Platform
- **User support email**: your-email@domain.com
- **App logo**: Upload your logo (120x120px minimum)
- **Application home page**: https://yourdomain.com
- **Application privacy policy**: https://yourdomain.com/privacy
- **Application terms of service**: https://yourdomain.com/terms

#### Developer Contact:
- **Email addresses**: your-email@domain.com

4. Click **SAVE AND CONTINUE**

#### Scopes (Step 2):
1. Click **ADD OR REMOVE SCOPES**
2. Select these scopes:
   - `userinfo.email` (See your primary Google Account email address)
   - `userinfo.profile` (See your personal info)
3. Click **UPDATE**
4. Click **SAVE AND CONTINUE**

#### Test Users (Step 3):
- Skip this for production (only needed for testing phase)
- Click **SAVE AND CONTINUE**

#### Summary (Step 4):
- Review everything
- Click **BACK TO DASHBOARD**

### 1.3 Submit for Verification (IMPORTANT!)
1. On OAuth consent screen page, you'll see **Publishing status: Testing**
2. Click **PUBLISH APP** button
3. Google will review your app (takes 1-3 days usually)
4. You'll need:
   - Privacy Policy URL (we'll create this)
   - Terms of Service URL (we'll create this)
   - Valid domain ownership

### 1.4 Create Production OAuth Client ID
1. Go to **Credentials** tab
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Application type: **Web application**
4. Name: **TaxVig Production**

#### Authorized JavaScript origins:
```
https://yourdomain.com
https://www.yourdomain.com
```

#### Authorized redirect URIs:
```
https://yourdomain.com/api/auth/callback/google
https://www.yourdomain.com/api/auth/callback/google
```

5. Click **CREATE**
6. **SAVE** your credentials:
   - Client ID: `xxxxx.apps.googleusercontent.com`
   - Client Secret: `GOCSPX-xxxxx`

## Step 2: Update Environment Variables

Add to your `.env.local` (and production environment):

```env
# Google OAuth Production
GOOGLE_CLIENT_ID=your-production-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-production-secret

# NextAuth
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=your-super-secret-key-min-32-chars

# Database (Neon)
DATABASE_URL=your-neon-connection-string

# R2 Storage
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your-r2-access-key
R2_SECRET_ACCESS_KEY=your-r2-secret-key
R2_BUCKET_NAME=taxvig
R2_PUBLIC_URL=https://your-r2-public-url.com
```

## Step 3: Deploy Legal Pages to Netlify

We've created separate legal pages that you can deploy to Netlify:
- Privacy Policy
- Terms of Service
- Cookie Policy
- Data Processing Agreement

### Deploy Steps:
1. Create a new folder `taxvig-legal` with the legal pages
2. Push to GitHub
3. Deploy to Netlify
4. Get URLs like:
   - `https://legal.yourdomain.com/privacy`
   - `https://legal.yourdomain.com/terms`

## Step 4: Update Google OAuth Consent Screen

After deploying legal pages:
1. Go back to Google Cloud Console
2. **OAuth consent screen** → **EDIT APP**
3. Update URLs:
   - Privacy Policy: `https://legal.yourdomain.com/privacy`
   - Terms of Service: `https://legal.yourdomain.com/terms`
4. Click **SAVE AND CONTINUE**
5. Click **PUBLISH APP** (if not already published)

## Step 5: Domain Verification (Required for Production)

### 5.1 Verify Domain Ownership
1. Go to: https://search.google.com/search-console
2. Add your domain: `yourdomain.com`
3. Verify using one of these methods:
   - DNS TXT record (recommended)
   - HTML file upload
   - HTML meta tag

### 5.2 Add Domain to Google Cloud
1. Go to Google Cloud Console
2. **APIs & Services** → **Domain verification**
3. Add your verified domain

## Step 6: Testing Production OAuth

### Test Checklist:
- [ ] OAuth consent screen shows your app name and logo
- [ ] Privacy Policy link works
- [ ] Terms of Service link works
- [ ] Users can sign in with Google
- [ ] User data is saved correctly
- [ ] No "unverified app" warning (after Google approval)

## Step 7: Monitoring & Compliance

### GDPR Compliance:
- [ ] Privacy Policy mentions data collection
- [ ] Users can delete their account
- [ ] Data export functionality
- [ ] Cookie consent banner

### Security:
- [ ] HTTPS enabled (Netlify provides this)
- [ ] Environment variables secured
- [ ] No secrets in frontend code
- [ ] Rate limiting enabled

## Troubleshooting

### "This app isn't verified" Warning
- Normal during testing phase
- Goes away after Google approves your app
- Takes 1-3 days for approval
- Users can still click "Advanced" → "Go to TaxVig (unsafe)" during testing

### Redirect URI Mismatch
- Make sure redirect URI in Google Console matches exactly
- Include both www and non-www versions
- Use HTTPS only

### Invalid Client Error
- Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- Make sure they're from production credentials
- Restart your app after changing env variables

## Production Deployment Checklist

- [ ] Google OAuth credentials created
- [ ] OAuth consent screen configured
- [ ] Legal pages deployed to Netlify
- [ ] Domain verified with Google
- [ ] Environment variables set in production
- [ ] App published (submitted for verification)
- [ ] Test login flow works
- [ ] Privacy Policy accessible
- [ ] Terms of Service accessible
- [ ] HTTPS enabled
- [ ] Database connected
- [ ] R2 storage configured

## Support

If you face issues:
1. Check Google Cloud Console → APIs & Services → Credentials
2. Verify all URLs are correct
3. Check browser console for errors
4. Review NextAuth logs
5. Test with different Google accounts

## Next Steps

After Google approves your app (1-3 days):
1. Remove test users restriction
2. App will be available to all Google users
3. No more "unverified app" warning
4. Ready for production! 🚀
