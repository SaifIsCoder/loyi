# Loyii E-Commerce Website

A modern e-commerce website with Stripe payment integration, built with HTML, CSS, JavaScript, and Firebase.

## Features

- 🛍️ Product catalog and shopping cart
- 💳 Stripe payment integration
- 🔐 User authentication (Firebase Auth)
- 📱 Responsive design
- ⚡ Optimized performance
- ✅ Real-time form validation

## Deployment on Vercel

### Prerequisites

1. A Vercel account ([sign up here](https://vercel.com/signup))
2. Stripe account with API keys
3. Firebase project configured

### Deployment Steps

1. **Install Vercel CLI** (optional, for CLI deployment):
   ```bash
   npm i -g vercel
   ```

2. **Set Environment Variables** in Vercel Dashboard:
   - Go to your project settings → Environment Variables
   - Add: `STRIPE_SECRET_KEY` = your Stripe secret key

3. **Deploy via Vercel Dashboard**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your Git repository OR drag and drop the project folder
   - Vercel will auto-detect the configuration

4. **Deploy via CLI** (alternative):
   ```bash
   vercel
   ```
   Follow the prompts to link your project.

### Project Structure

```
├── api/
│   └── create-checkout-session.js  # Stripe API endpoint
├── assets/
│   ├── css/                         # Stylesheets
│   ├── images/                      # Images
│   └── js/                          # JavaScript files
├── auth/
│   ├── login.html                   # Login page
│   └── signup.html                  # Signup page
├── backend/                         # Express server (local dev)
├── public/                          # Static files
├── vercel.json                      # Vercel configuration
└── package.json                     # Dependencies
```

### Environment Variables

Create a `.env` file for local development (this file is not committed to Git):

```bash
# Stripe API Keys - Get your keys from https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here

# Optional: Port for local development server
PORT=5500
```

**Important:** Never commit your actual secret keys to Git. In Vercel, add environment variables in Project Settings → Environment Variables.

### API Endpoints

- `POST /api/create-checkout-session` - Creates Stripe checkout session

### Local Development

```bash
# Install dependencies
npm install

# Run backend server (for Stripe)
cd backend
npm install
node server.js
```

### Notes

- The frontend is static HTML/CSS/JS
- Stripe integration uses serverless functions on Vercel
- Firebase Auth is configured in `assets/js/firebase.js`
- All images and assets are served statically

### Support

For issues or questions, please check the Vercel documentation or Stripe API docs.


