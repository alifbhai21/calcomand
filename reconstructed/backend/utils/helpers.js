'use strict';

const crypto = require('crypto');

/**
 * Hash an IP address with MD5 for privacy-safe storage.
 * GDPR: We never store raw IPs — only hashed values.
 *
 * @param {string} ip - Raw IP address
 * @returns {string} - MD5 hex hash
 */
function hashIP(ip) {
  if (!ip || typeof ip !== 'string') return 'unknown';
  return crypto.createHash('md5').update(ip.trim()).digest('hex');
}

/**
 * Get today's date as YYYY-MM-DD string (UTC).
 * Used for daily aggregated tool_stats records.
 *
 * @returns {string}
 */
function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Detect device type from user agent string using ua-parser-js.
 * Returns 'mobile', 'tablet', 'desktop', or 'unknown'.
 *
 * @param {string} userAgentString
 * @returns {'mobile'|'tablet'|'desktop'|'unknown'}
 */
function detectDeviceType(userAgentString) {
  if (!userAgentString) return 'unknown';

  try {
    // ua-parser-js v2 exports are different — use dynamic require
    const { UAParser } = require('ua-parser-js');
    const parser  = new UAParser(userAgentString);
    const result  = parser.getResult();
    const device  = result.device;

    if (device && device.type === 'mobile')  return 'mobile';
    if (device && device.type === 'tablet')  return 'tablet';
    if (device && device.type === 'console') return 'desktop';

    // If device.type is undefined/null it's typically a desktop browser
    return 'desktop';
  } catch {
    return 'unknown';
  }
}

/**
 * Determine traffic source from referrer and UTM params.
 *
 * Rules (in priority order):
 *   1. utm_source=google → organicTraffic
 *   2. Google referrer URL → organicTraffic
 *   3. Known social domains → socialTraffic
 *   4. No referrer at all → directTraffic
 *   5. Any other referrer → referralTraffic
 *
 * @param {string} referrer  - document.referrer from the browser
 * @param {string} utmSource - utm_source query param
 * @returns {'organicTraffic'|'socialTraffic'|'directTraffic'|'referralTraffic'}
 */
function detectTrafficSource(referrer, utmSource) {
  const GOOGLE_DOMAINS  = ['google.', 'bing.', 'yahoo.', 'duckduckgo.', 'baidu.', 'yandex.'];
  const SOCIAL_DOMAINS  = ['facebook.', 'instagram.', 'twitter.', 'x.com', 't.co', 'reddit.', 'pinterest.', 'linkedin.', 'tiktok.', 'youtube.'];

  const utmLower     = (utmSource || '').toLowerCase().trim();
  const referrerLower = (referrer  || '').toLowerCase().trim();

  // UTM source takes highest priority
  if (utmLower === 'google' || utmLower === 'bing' || utmLower === 'yahoo' || utmLower === 'organic') {
    return 'organicTraffic';
  }

  if (['facebook', 'instagram', 'twitter', 'reddit', 'pinterest', 'linkedin', 'tiktok', 'youtube'].includes(utmLower)) {
    return 'socialTraffic';
  }

  // Check referrer domain
  if (referrerLower) {
    if (GOOGLE_DOMAINS.some((d) => referrerLower.includes(d))) {
      return 'organicTraffic';
    }
    if (SOCIAL_DOMAINS.some((d) => referrerLower.includes(d))) {
      return 'socialTraffic';
    }
    return 'referralTraffic';
  }

  // No referrer = direct traffic
  return 'directTraffic';
}

/**
 * Get client IP address from request.
 * Handles proxy setups (Vercel, Cloudflare, Railway, Render).
 *
 * @param {import('express').Request} req
 * @returns {string}
 */
function getClientIP(req) {
  // Cloudflare sets CF-Connecting-IP
  if (req.headers['cf-connecting-ip']) {
    return req.headers['cf-connecting-ip'];
  }

  // Standard forwarded-for (Vercel, Render, Railway)
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    // May be comma-separated list — take the first (leftmost = client)
    return forwarded.split(',')[0].trim();
  }

  return req.socket?.remoteAddress || req.ip || 'unknown';
}

/**
 * Format a standard API error response object.
 *
 * @param {string} code    - Error code (e.g. 'VALIDATION_ERROR')
 * @param {string} message - Human-readable message
 * @param {object} [fields] - Optional field-level errors
 */
function buildErrorResponse(code, message, fields = null) {
  const response = {
    success: false,
    error: { code, message },
  };
  if (fields) response.error.fields = fields;
  return response;
}

module.exports = {
  hashIP,
  getTodayDateString,
  detectDeviceType,
  detectTrafficSource,
  getClientIP,
  buildErrorResponse,
};
