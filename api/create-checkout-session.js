// Vercel serverless function for Stripe checkout
require('dotenv').config();
const Stripe = require('stripe');

if (!process.env.STRIPE_SECRET_KEY) {
  console.error('STRIPE_SECRET_KEY environment variable is not set');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * Helper: sanitize/validate incoming cart items from client.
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

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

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
        currency: 'gbp',
        product_data: {
          name: it.title,
          images: it.img ? [it.img] : undefined,
        },
        unit_amount: it.price_cents,
      },
      quantity: it.quantity,
    }));

    // Get the origin from request headers
    const origin = req.headers.origin || req.headers.referer || 'http://localhost:3000';
    const baseUrl = origin.replace(/\/$/, '');

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items,
      success_url: `${baseUrl}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/cancel.html`,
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
};

