'use strict';

const express = require('express');
const router  = express.Router();

const Lead = require('../models/Lead');
const { strictLimiter }             = require('../middleware/rateLimit');
const { validateLeadSubscription, sanitizeString } = require('../middleware/validate');
const { hashIP, getClientIP, buildErrorResponse }  = require('../utils/helpers');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/leads/subscribe
// Email newsletter signup from any calculator page.
// ─────────────────────────────────────────────────────────────────────────────
router.post('/subscribe', strictLimiter, async (req, res) => {
  try {
    const body = req.body || {};

    // ── Honeypot check — silent rejection for bots ───────────────────────
    // If the hidden honeypot field is filled, the request is from a bot.
    // Return fake success so bots don't know they were rejected.
    if (body.honeypot && body.honeypot.trim() !== '') {
      return res.status(200).json({ success: true, message: 'Successfully subscribed!' });
    }

    // ── Validate ────────────────────────────────────────────────────────
    const { valid, errors } = validateLeadSubscription(body);
    if (!valid) {
      return res.status(400).json(
        buildErrorResponse('VALIDATION_ERROR', 'Validation failed', errors)
      );
    }

    // ── GDPR consent required ────────────────────────────────────────────
    if (!body.consentGiven) {
      return res.status(400).json(
        buildErrorResponse('VALIDATION_ERROR', 'Consent is required to subscribe')
      );
    }

    const rawIP  = getClientIP(req);
    const ipHash = hashIP(rawIP);
    const email  = body.email.toLowerCase().trim();

    // ── Upsert — no duplicate errors ────────────────────────────────────
    // If the email already exists, update metadata but don't throw conflict.
    const lead = await Lead.findOneAndUpdate(
      { email },
      {
        $set: {
          sourceTool:       sanitizeString(body.sourceTool, 100) || undefined,
          sourceUrl:        sanitizeString(body.sourceUrl,  500) || undefined,
          leadMagnet:       body.leadMagnet || undefined,
          consentGiven:     true,
          consentTimestamp: new Date(),
          isSubscribed:     true,
          ipHash,
          updatedAt:        new Date(),
        },
        $setOnInsert: {
          email,
          createdAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Successfully subscribed!',
    });
  } catch (err) {
    // E11000 = Mongoose duplicate key error (edge case in race condition)
    if (err.code === 11000) {
      // Treat as success — user is already subscribed
      return res.status(200).json({ success: true, message: 'Successfully subscribed!' });
    }

    console.error('POST /api/leads/subscribe error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to process subscription')
    );
  }
});

module.exports = router;
