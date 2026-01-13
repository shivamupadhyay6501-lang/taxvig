# 🚨 URGENT: Setup R2 CORS (2 minutes)

## Why?
Vercel hobby plan = 4.5MB limit. We need direct browser → R2 upload to handle 50k+ invoices.

## Steps

### 1. Go to Cloudflare Dashboard
https://dash.cloudflare.com/

### 2. Navigate to R2
- Click "R2" in left sidebar
- Click on "taxvig" bucket
- Click "Settings" tab
- Scroll to "CORS Policy"

### 3. Click "Add CORS Policy" and paste this:

```json
[
  {
    "AllowedOrigins": [
      "http://localhost:3000",
      "https://*.vercel.app"
    ],
    "AllowedMethods": [
      "GET",
      "PUT"
    ],
    "AllowedHeaders": [
      "Content-Type"
    ],
    "ExposeHeaders": [],
    "MaxAgeSeconds": 3600
  }
]
```

### 4. Click "Save"

### 5. Test
- Go to http://localhost:3000/reconcile
- Upload files
- Should work now! ✅

## What This Does

- Browser gets presigned URL from your backend (small request)
- Browser uploads directly to R2 (bypasses Vercel)
- No size limits!
- Works on Vercel free tier!

## After You Buy Domain

When you get taxvig.com, add it to AllowedOrigins:

```json
"AllowedOrigins": [
  "http://localhost:3000",
  "https://*.vercel.app",
  "https://taxvig.com",
  "https://www.taxvig.com"
]
```

That's it! 🎉
