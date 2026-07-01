'use strict';

const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const { requireUser } = require('../middleware/auth');

// POST /api/subscription (Manually sets subscription for testing)
router.post('/', requireUser, async (req, res) => {
  try {
    const { plan, durationDays } = req.body;

    if (!plan || !['free', 'premium'].includes(plan)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'plan must be either "free" or "premium".' }
      });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (durationDays || 30));

    const sub = await Subscription.findOneAndUpdate(
      { userId: req.user._id },
      {
        plan,
        status: plan === 'premium' ? 'active' : 'canceled',
        paymentStatus: plan === 'premium' ? 'paid' : 'unpaid',
        expiresAt
      },
      { upsert: true, new: true }
    );

    // Update User role
    req.user.role = plan;
    await req.user.save();

    return res.status(200).json({
      success: true,
      message: 'Subscription updated successfully.',
      subscription: sub
    });
  } catch (err) {
    console.error('Subscription update error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update subscription.' }
    });
  }
});

// GET /api/premium-access (Check if active premium)
router.get('/premium-access', requireUser, async (req, res) => {
  try {
    const sub = await Subscription.findOne({ userId: req.user._id });
    const hasAccess = sub && sub.plan === 'premium' && sub.status === 'active' && sub.expiresAt > new Date();

    return res.status(200).json({
      success: true,
      premiumAccess: !!hasAccess,
      expiresAt: sub ? sub.expiresAt : null
    });
  } catch (err) {
    console.error('Premium access check error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to check premium access.' }
    });
  }
});

module.exports = router;
