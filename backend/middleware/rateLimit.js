'use strict';

const rateLimit = require('express-rate-limit');

/**
 * Global Rate Limiter
 * 100 requests per 15 minutes per IP — applied to all /api/ routes
 */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      100,
  standardHeaders: true,  // Return rate limit info in `RateLimit-*` headers
  legacyHeaders:   false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    error: {
      code:    'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP. Please try again in 15 minutes.',
    },
  },
  skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
});

/**
 * Strict Limiter — for lead/email signup endpoint
 * 10 requests per hour per IP
 */
const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max:      10,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    error: {
      code:    'RATE_LIMIT_EXCEEDED',
      message: 'Too many signup attempts. Please try again in 1 hour.',
    },
  },
  skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
});

/**
 * Contact Form Limiter
 * 5 submissions per hour per IP
 */
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max:      5,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    error: {
      code:    'RATE_LIMIT_EXCEEDED',
      message: 'Too many contact form submissions. Please try again in 1 hour.',
    },
  },
  skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
});

/**
 * Analytics Limiter
 * 300 requests per 15 minutes per IP
 * (Higher limit because every page visit + calculation sends events)
 */
const analyticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      300,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    error: {
      code:    'RATE_LIMIT_EXCEEDED',
      message: 'Too many analytics events. Please slow down.',
    },
  },
  skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      15,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    error: {
      code:    'RATE_LIMIT_EXCEEDED',
      message: 'Too many login or registration attempts. Please try again in 15 minutes.',
    },
  },
  skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
});

const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max:      5,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    error: {
      code:    'RATE_LIMIT_EXCEEDED',
      message: 'Too many OTP requests. Please try again in 1 hour.',
    },
  },
  skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
});

module.exports = {
  globalLimiter,
  strictLimiter,
  contactLimiter,
  analyticsLimiter,
  authLimiter,
  otpLimiter
};
