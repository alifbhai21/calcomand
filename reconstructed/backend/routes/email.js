'use strict';

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { Resend } = require('resend');
const User = require('../models/User');
const { otpLimiter } = require('../middleware/rateLimit');

let resendClient = null;
if (process.env.RESEND_API_KEY) {
  resendClient = new Resend(process.env.RESEND_API_KEY);
}

// POST /api/email/send-otp
router.post('/send-otp', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Email address is required.' }
      });
    }

    // Find or create user
    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Create a skeleton user for registration verification
      const randomPassword = crypto.randomUUID();
      user = await User.create({
        email: email.toLowerCase(),
        password: randomPassword
      });
    }

    // Generate 6-digit OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    console.log(`[OTP Verification] Generated OTP ${otp} for email ${email}`);

    if (resendClient) {
      await resendClient.emails.send({
        from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        to: email,
        subject: 'FinCalc Pro — Verify Your Email',
        html: `<p>Your email verification code is: <strong>${otp}</strong>. It will expire in 10 minutes.</p>`
      });

      return res.status(200).json({
        success: true,
        message: 'Verification OTP code dispatched successfully.'
      });
    } else {
      // Fallback response for local sandbox testing
      return res.status(200).json({
        success: true,
        message: 'Mock verification OTP code generated (Resend not configured). Check console logs.',
        mockOtp: otp // Help user easily complete signup in local dev
      });
    }
  } catch (err) {
    console.error('OTP send error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to send OTP verification email.' }
    });
  }
});

module.exports = router;
