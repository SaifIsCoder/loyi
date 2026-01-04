// server.js
require('dotenv').config();
const express = require('express');
const Stripe = require('stripe');
const cors = require('cors');
const path = require('path');

const app = express();

if (!process.env.STRIPE_SECRET_KEY) {
  console.error('⚠️  Warning: STRIPE_SECRET_KEY environment variable is not set.');
  console.error('   Create a .env file with your Stripe secret key.');
}

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors());
app.use(express.json());
// serve your static frontend if desired (optional)

/**
 * Helper: sanitize/validate incoming cart items from client.
 * Expect: [{ title, price, quantity, img }]
 */
function sanitizeItems(items) {
  if (!Array.isArray(items)) return [];
  const out = [];
  for (let i = 0; i < items.length && out.length < 20; i++) {
    const it = items[i];
    if (!it) continue;
    const title = String(it.title || '').slice(0, 200);
    const price = Number(it.price);
    const qty = parseInt(it.quantity || 1, 10);
    const img = it.img ? String(it.img).slice(0, 1000) : undefined;
    if (isNaN(price) || price <= 0) continue;
    if (!title) continue;
    out.push({
      title,
      price_cents: Math.round(price * 100),
      quantity: Math.max(1, Math.min(99, isNaN(qty) ? 1 : qty)),
      img,
    });
  }
  return out;
}

/**
 * Create a Checkout Session
 * POST body: { items: [...] }  OR if missing, server can create a default test item.
 */
app.post('/create-checkout-session', async (req, res) => {
  try {
    const rawItems = req.body.items || [];
    const items = sanitizeItems(rawItems);

    // fallback if no items provided
    if (items.length === 0) {
      items.push({
        title: 'Test Product (fallback)',
        price_cents: 2000,
        quantity: 1,
        img: 'https://via.placeholder.com/512x512.png?text=Test+Product',
      });
    }

    // Build Stripe line_items from sanitized items
    const line_items = items.map((it) => ({
      price_data: {
        currency: 'gbp', // change if needed
        product_data: {
          name: it.title,
          images: it.img ? [it.img] : undefined,
        },
        unit_amount: it.price_cents,
      },
      quantity: it.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items,
      // change domain to your deployed domain in production
      success_url: `${req.protocol}://${req.get('host')}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.protocol}://${req.get('host')}/cancel.html`,
      // optional metadata for your bookkeeping
      metadata: {
        source: 'casmart_demo',
        items_count: String(items.reduce((s, i) => s + i.quantity, 0)),
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('create-checkout-session error', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});


const PORT = process.env.PORT || 5500;
app.listen(PORT, () => console.log(`Server listening on http://127.0.0.1::${PORT}`));
