
1: 'use strict';
2: 
3: /**
4:  * CORS Configuration
5:  * Explicit origin allowlist — never wildcard '*' in production.
6:  * Reads allowed origins from FRONTEND_URL env variable.
7:  */
8: 
9: function buildCorsOptions() {
10:   // Support comma-separated list of origins for multi-domain setups
11:   const rawOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
12:   const allowedOrigins = rawOrigin.split(',').map((o) => o.trim());
13: 
14:   return {
15:     origin(requestOrigin, callback) {
16:       // Allow server-to-server calls (no origin header) and Postman during dev
17:       if (!requestOrigin) {
18:         return callback(null, true);
19:       }
20: 
21:       if (allowedOrigins.includes(requestOrigin)) {
22:         return callback(null, true);
23:       }
24: 
25:       // In development, also allow localhost on any port for convenience
26:       if (
27:         process.env.NODE_ENV !== 'production' &&
28:         /^http:\/\/localhost:\d+$/.test(requestOrigin)
29:       ) {
30:         return callback(null, true);
31:       }
32: 
33:       callback(new Error(`CORS: Origin '${requestOrigin}' is not allowed`));
34:     },
35:     credentials: true,
36:     methods: ['GET', 'POST', 'OPTIONS'],
37:     allowedHeaders: ['Content-Type', 'x-admin-secret'],
38:     optionsSuccessStatus: 200, // Some browsers (IE11) choke on 204
39:   };
40: }
41: 
42: module.exports = buildCorsOptions();

(End of file - total 42 lines)
