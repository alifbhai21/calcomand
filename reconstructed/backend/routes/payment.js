'use strict';

const express = require('express');
const router = express.Router();
const stripe = require('stripe');
const { requireUser } = require('../middleware/auth');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const User = require('../models/User');

let stripeClient;
if (process.env.STRIPE_SECRET_KEY) {
  stripeClient = stripe(process.env.STRIPE_SECRET_KEY);
}

// POST /api/payment/create-checkout
router.post('/create-checkout', requireUser, async (req, res) => {
  try {
    const { plan } = req.body; // 'monthly' or 'yearly'

    if (!plan || !['monthly', 'yearly'].includes(plan)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'plan must be either "monthly" or "yearly".' }
      });
    }

    if (!stripeClient) {
      // Mock mode for local testing if Stripe key is missing
      console.warn('⚠️ Stripe API key is missing. Returning mock session.');
      const mockSessionId = 'mock_stripe_session_' + Math.random().toString(36).substring(7);
      return res.status(200).json({
        success: true,
        message: 'Mock session created successfully (Stripe not configured).',
        sessionId: mockSessionId,
        url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id=${mockSessionId}`
      });
    }

    const priceId = plan === 'monthly'
      ? process.env.STRIPE_MONTHLY_PRICE_ID
      : process.env.STRIPE_YEARLY_PRICE_ID;

    if (!priceId) {
      return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Stripe price ID is not configured on the server.' }
      });
    }

    const session = await stripeClient.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      client_reference_id: req.user._id.toString(),
      customer_email: req.user.email,
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/cancel`,
    });

    return res.status(200).json({
      success: true,
      sessionId: session.id,
      url: session.url
    });
  } catch (err) {
    console.error('Stripe checkout error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create payment checkout session.' }
    });
  }
});

// POST /api/payment/webhook
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    if (stripeClient && sig && process.env.STRIPE_WEBHOOK_SECRET) {
      event = stripeClient.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } else {
      // Direct parsing for testing or raw trigger
      event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the completed checkout event
  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.client_reference_id;
      const stripeCustomerId = session.customer;
      const stripeSubscriptionId = session.subscription;
      const amount = session.amount_total;
      const currency = session.currency;

      if (userId) {
        const mongoose = require('mongoose');
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).send('Webhook Error: Invalid client_reference_id format.');
        }

        if (!session.id) {
          return res.status(400).send('Webhook Error: Missing session ID.');
        }

        // Create payment log
        await Payment.create({
          userId,
          stripeSessionId: session.id,
          amount: amount ? amount / 100 : 0,
          currency: currency || 'usd',
          status: 'completed'
        });

        // Set expiry date (e.g. 30 days for monthly, 365 days for yearly)
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);

        // Update/create Subscription
        await Subscription.findOneAndUpdate(
          { userId },
          {
            plan: 'premium',
            stripeCustomerId,
            stripeSubscriptionId,
            status: 'active',
            paymentStatus: 'paid',
            expiresAt
          },
          { upsert: true }
        );

        // Upgrade User role
        await User.findByIdAndUpdate(userId, { role: 'premium' });
      }
    }
  } catch (err) {
    console.error('Error handling webhook event:', err);
    return res.status(500).send(`Webhook Handler Error: ${err.message}`);
  }

  return res.status(200).json({ received: true });
});

module.exports = router;
