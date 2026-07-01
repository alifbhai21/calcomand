'use strict';

/**
 * CORS Configuration
 * Explicit origin allowlist — never wildcard '*' in production.
 * Reads allowed origins from FRONTEND_URL env variable.
 */

function buildCorsOptions() {
  // Support comma-separated list of origins for multi-domain setups
  const rawOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
  const allowedOrigins = rawOrigin.split(',').map((o) => o.trim());

  return {
    origin(requestOrigin, callback) {
      // Allow server-to-server calls (no origin header) and Postman during dev
      if (!requestOrigin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(requestOrigin)) {
        return callback(null, true);
      }

      // In development, also allow localhost on any port for convenience
      if (
        process.env.NODE_ENV !== 'production' &&
        /^http:\/\/localhost:\d+$/.test(requestOrigin)
      ) {
        return callback(null, true);
      }

      callback(new Error(`CORS: Origin '${requestOrigin}' is not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-secret'],
    optionsSuccessStatus: 200, // Some browsers (IE11) choke on 204
  };
}

module.exports = buildCorsOptions();
