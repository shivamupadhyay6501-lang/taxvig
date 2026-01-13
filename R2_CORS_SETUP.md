# R2 CORS Setup for Direct Browser Upload

## Problem
Vercel has 4.5MB request limit on hobby plan. We need direct browser → R2 upload.

## Solution: CORS Configuration

### Step 1: Add CORS to R2 Bucket

Go to Cloudflare Dashboard → R2 → taxvig bucket → Settings → CORS Policy

Add this CORS configuration:

```json
[
  {
    "AllowedOrigins": [
      "http://localhost:3000",
      "https://*.vercel.app",
      "https://taxvig.com"
    ],
    "AllowedMethods": [
      "GET",
      "PUT",
      "POST"
    ],
    "AllowedHeaders": [
      "*"
    ],
    "ExposeHeaders": [
      "ETag"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

### Step 2: Test Upload

After CORS is set, the app will upload directly from browser to R2, bypassing Vercel's 4.5MB limit!

### How It Works

1. Browser requests presigned URL from backend
2. Backend generates secure upload URL (valid for 1 hour)
3. Browser uploads directly to R2 using presigned URL
4. Backend saves only the URL reference in database

**Result:** Unlimited file size, no Vercel limits! 🚀
