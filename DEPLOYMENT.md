# Vercel Deployment Guide

## Quick Start

Your project is now ready to deploy on Vercel! 🚀

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Go to [vercel.com](https://vercel.com)** and sign in
2. Click **"Add New Project"**
3. **Import your repository** (if using Git) OR **drag and drop** your project folder
4. Vercel will auto-detect the configuration from `vercel.json`
5. **Add Environment Variable**:
   - Go to Project Settings → Environment Variables
   - Add: `STRIPE_SECRET_KEY` = `your_stripe_secret_key_here`
6. Click **"Deploy"**

### Option 2: Deploy via CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# For production deployment
vercel --prod
```

## What's Configured

✅ **Static Files**: All HTML, CSS, JS, and images will be served  
✅ **API Endpoint**: `/api/create-checkout-session` is configured as a serverless function  
✅ **Environment Variables**: Ready for Stripe secret key  
✅ **Routing**: All routes properly configured  

## Important Notes

1. **Stripe Secret Key**: Make sure to add your Stripe secret key as an environment variable in Vercel
2. **Firebase Config**: Already configured in `assets/js/firebase.js`
3. **API Endpoint**: The checkout now uses `/api/create-checkout-session` (works on Vercel)
4. **Cancel Page**: `cancel.html` has been copied to root directory

## Testing After Deployment

1. Visit your Vercel URL (e.g., `https://your-project.vercel.app`)
2. Add items to cart
3. Click "Checkout" - should redirect to Stripe
4. Test with Stripe test card: `4242 4242 4242 4242`

## Troubleshooting

- **API not working?** Check that `STRIPE_SECRET_KEY` is set in Vercel environment variables
- **404 errors?** Make sure all HTML files are in the root directory
- **Images not loading?** Check that paths use relative URLs (starting with `./`)

## Project Structure for Vercel

```
/
├── api/
│   └── create-checkout-session.js  ← Serverless function
├── assets/                           ← Static assets
├── auth/                             ← Auth pages
├── *.html                            ← All HTML pages
├── vercel.json                       ← Vercel config
└── package.json                      ← Dependencies
```

Your project is ready! 🎉


