'use strict';

const express = require('express');
const router  = express.Router();

const Contact = require('../models/Contact');
const { contactLimiter }             = require('../middleware/rateLimit');
const { validateContact, sanitizeString } = require('../middleware/validate');
const { hashIP, getClientIP, buildErrorResponse } = require('../utils/helpers');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/contact
// Contact form submission — bug reports, partnerships, general questions.
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', contactLimiter, async (req, res) => {
  try {
    const body = req.body || {};

    // ── Honeypot check — silent rejection for bots ───────────────────────
    // The frontend includes a hidden <input name="honeypot"> that humans won't fill.
    if (body.honeypot && body.honeypot.trim() !== '') {
      // Fake success — bots don't know they were rejected
      return res.status(200).json({
        success: true,
        message: 'Your message has been received. We will get back to you shortly.',
      });
    }

    // ── Validate ────────────────────────────────────────────────────────
    const { valid, errors } = validateContact(body);
    if (!valid) {
      return res.status(400).json(
        buildErrorResponse('VALIDATION_ERROR', 'Validation failed', errors)
      );
    }

    const rawIP  = getClientIP(req);
    const ipHash = hashIP(rawIP);

    // ── Save contact submission ──────────────────────────────────────────
    const contact = await Contact.create({
      name:     sanitizeString(body.name,    100),
      email:    body.email.toLowerCase().trim(),
      subject:  body.subject || 'general',
      message:  sanitizeString(body.message, 2000),
      toolId:   sanitizeString(body.toolId,  100) || undefined,
      honeypot: body.honeypot || '', // Store for spam audit (was empty/bot-filled)
      ipHash,
      status:   'new',
      createdAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Your message has been received. We will get back to you shortly.',
      id: contact._id,
    });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to submit contact form')
    );
  }
});

module.exports = router;
