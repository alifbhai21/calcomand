'use strict';

/**
 * Input Validation Helpers
 *
 * Lightweight validation without external dependencies.
 * Returns structured error objects matching the API error shape.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const VALID_EVENT_TYPES = [
  'page_view',
  'calculation_run',
  'share_click',
  'download_pdf',
  'email_submit',
];

const VALID_LEAD_MAGNETS = [
  'save_calculation',
  'newsletter',
  'pdf_download',
  'tax_guide',
];

const VALID_SUBJECTS = ['bug_report', 'feature_request', 'business', 'general'];

/**
 * Sanitize a string — trim, strip null bytes, limit length
 */
function sanitizeString(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLength);
}

/**
 * Validate analytics event payload
 */
function validateAnalyticsEvent(body) {
  const errors = {};

  if (!body.eventType || !VALID_EVENT_TYPES.includes(body.eventType)) {
    errors.eventType = [`eventType must be one of: ${VALID_EVENT_TYPES.join(', ')}`];
  }

  if (!body.toolId || typeof body.toolId !== 'string' || body.toolId.trim() === '') {
    errors.toolId = ['toolId is required and must be a non-empty string'];
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true };
}

/**
 * Validate lead subscription payload
 */
function validateLeadSubscription(body) {
  const errors = {};

  if (!body.email || !EMAIL_REGEX.test(body.email)) {
    errors.email = ['A valid email address is required'];
  }

  if (body.consentGiven !== true) {
    errors.consentGiven = ['You must agree to receive emails (consent required)'];
  }

  if (body.leadMagnet && !VALID_LEAD_MAGNETS.includes(body.leadMagnet)) {
    errors.leadMagnet = [`leadMagnet must be one of: ${VALID_LEAD_MAGNETS.join(', ')}`];
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true };
}

/**
 * Validate contact form payload
 */
function validateContact(body) {
  const errors = {};

  const name = sanitizeString(body.name, 100);
  if (!name || name.length < 2) {
    errors.name = ['name must be at least 2 characters'];
  }

  if (!body.email || !EMAIL_REGEX.test(body.email)) {
    errors.email = ['A valid email address is required'];
  }

  const message = sanitizeString(body.message, 2000);
  if (!message || message.length < 10) {
    errors.message = ['message must be at least 10 characters'];
  }

  if (body.subject && !VALID_SUBJECTS.includes(body.subject)) {
    errors.subject = [`subject must be one of: ${VALID_SUBJECTS.join(', ')}`];
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true };
}

/**
 * Parse and validate integer query param with min/max bounds
 */
function parseIntParam(value, defaultVal, min, max) {
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) return defaultVal;
  return Math.min(max, Math.max(min, parsed));
}

module.exports = {
  sanitizeString,
  validateAnalyticsEvent,
  validateLeadSubscription,
  validateContact,
  parseIntParam,
  EMAIL_REGEX,
};
