# TaxVig Legal Pages

Static legal pages for TaxVig platform - ready to deploy on Netlify!

## 📋 What's Included

- **Privacy Policy** (`privacy.html`) - GDPR compliant privacy policy
- **Terms of Service** (`terms.html`) - Complete terms and conditions
- **Cookie Policy** (`cookies.html`) - Detailed cookie usage information
- **Data Processing Agreement** (`dpa.html`) - GDPR DPA for enterprise customers
- **Index Page** (`index.html`) - Landing page with links to all documents

## 🚀 Deploy to Netlify

### Option 1: Drag & Drop (Easiest)
1. Go to https://app.netlify.com/drop
2. Drag the entire `legal-pages` folder
3. Done! You'll get a URL like `https://random-name.netlify.app`

### Option 2: GitHub + Netlify (Recommended)
1. Create a new GitHub repository called `taxvig-legal`
2. Push this folder to the repo:
   ```bash
   cd legal-pages
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/taxvig-legal.git
   git push -u origin main
   ```
3. Go to https://app.netlify.com
4. Click "Add new site" → "Import an existing project"
5. Connect to GitHub and select `taxvig-legal` repo
6. Deploy settings:
   - Build command: (leave empty)
   - Publish directory: `.` (root)
7. Click "Deploy site"

### Option 3: Netlify CLI
```bash
cd legal-pages
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

## 🌐 Custom Domain Setup

### After Deployment:
1. Go to Netlify dashboard → Site settings → Domain management
2. Click "Add custom domain"
3. Enter your domain (e.g., `legal.taxvig.com`)
4. Add DNS records as instructed by Netlify
5. Wait for SSL certificate (automatic, takes ~1 minute)

### Your URLs will be:
- `https://legal.taxvig.com/` - Index page
- `https://legal.taxvig.com/privacy` - Privacy Policy
- `https://legal.taxvig.com/terms` - Terms of Service
- `https://legal.taxvig.com/cookies` - Cookie Policy
- `https://legal.taxvig.com/dpa` - Data Processing Agreement

## ✏️ Customization Required

Before deploying, update these placeholders:

### In ALL files:
- Replace `[Your Business Address]` with your actual address
- Replace `privacy@taxvig.com` with your email
- Replace `legal@taxvig.com` with your email
- Replace `support@taxvig.com` with your email
- Replace `dpo@taxvig.com` with your DPO email

### Quick Find & Replace:
```bash
# In VS Code or any editor:
Find: [Your Business Address]
Replace: Your Actual Address, City, State, PIN

Find: privacy@taxvig.com
Replace: your-email@yourdomain.com

Find: legal@taxvig.com
Replace: your-email@yourdomain.com

Find: support@taxvig.com
Replace: your-email@yourdomain.com

Find: dpo@taxvig.com
Replace: your-email@yourdomain.com
```

## 📝 Update Google OAuth Consent Screen

After deploying to Netlify:

1. Go to Google Cloud Console
2. APIs & Services → OAuth consent screen
3. Click "EDIT APP"
4. Update these URLs:
   - **Privacy Policy URL**: `https://legal.taxvig.com/privacy`
   - **Terms of Service URL**: `https://legal.taxvig.com/terms`
5. Save changes

## 🔒 Security Features

All pages include:
- ✅ Responsive design (mobile-friendly)
- ✅ Clean, professional styling
- ✅ Security headers (via netlify.toml)
- ✅ HTTPS (automatic via Netlify)
- ✅ No tracking or analytics
- ✅ Fast loading times

## 📱 Mobile Responsive

All pages are fully responsive and look great on:
- Desktop computers
- Tablets
- Mobile phones

## 🎨 Styling

The pages use a consistent design with:
- Purple gradient header (#667eea to #764ba2)
- Clean white content cards
- Easy-to-read typography
- Highlighted important sections
- Professional color scheme

## 🔄 Updates

To update any legal document:
1. Edit the HTML file
2. Commit and push to GitHub (if using GitHub deployment)
3. Netlify will auto-deploy
4. Changes live in ~30 seconds

## 📞 Support

If you need help:
- Check Netlify docs: https://docs.netlify.com
- Contact: support@taxvig.com

## ✅ Deployment Checklist

- [ ] Customize all email addresses
- [ ] Add your business address
- [ ] Deploy to Netlify
- [ ] Set up custom domain (optional)
- [ ] Test all pages load correctly
- [ ] Update Google OAuth consent screen URLs
- [ ] Verify HTTPS is working
- [ ] Test on mobile devices
- [ ] Bookmark the URLs for future reference

## 🎉 You're Done!

Your legal pages are now live and ready to use for Google OAuth production approval!
