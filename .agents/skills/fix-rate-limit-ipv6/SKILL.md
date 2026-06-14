---
name: fix-rate-limit-ipv6
description: Troubleshooting and resolving express-rate-limit validation warnings regarding custom keyGenerator IPv6 usage in Express backends.
---

# Resolving express-rate-limit IPv6 Validation Errors

This skill provides step-by-step guidance on identifying and fixing the following validation warning in Node.js/Express applications:
`ValidationError: Custom keyGenerator appears to use request IP without calling the ipKeyGenerator helper function for IPv6 addresses.`

## When to Use
Use this skill when:
- The backend logs a rate-limiting validation warning regarding IPv6 address extraction on startup.
- You are reviewing or modifying `express-rate-limit` middleware configurations.

## Resolution Guide

### Option A: Remove Redundant Custom keyGenerators (Recommended)
If your application uses Express's built-in proxy support (`app.set('trust proxy', 1)`), the custom keyGenerator logic is unnecessary because the library's default behavior automatically extracts and normalizes the client IP safely for both IPv4 and IPv6.

1. Open your rate limiter definition file (e.g., [rateLimit.js](file:///d:/CalcCommand/backend/middleware/rateLimit.js)).
2. Locate the rate-limiting configuration block:
   ```javascript
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100,
     keyGenerator(req) {
       return req.ip || req.headers['x-forwarded-for'] || 'unknown';
     }
   });
   ```
3. Remove the `keyGenerator` property entirely from the options object. The middleware will default to its secure, IPv6-compliant IP extraction mechanism.

---

### Option B: Use the ipKeyGenerator Helper (If Custom Logic is Required)
If you must use custom key generation logic (e.g., rate-limiting based on a combination of IP and user identifier):

1. Import `ipKeyGenerator` from the `express-rate-limit` package:
   ```javascript
   const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
   ```
2. Wrap your request inside `ipKeyGenerator(req)` to ensure the returned IP is normalized and compliant with IPv6:
   ```javascript
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100,
     keyGenerator: (req) => {
       // Your custom logic here, then return normalized IP
       return ipKeyGenerator(req);
     }
   });
   ```
