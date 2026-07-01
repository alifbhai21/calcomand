
1: 'use strict';
2: 
3: const rateLimit = require('express-rate-limit');
4: 
5: /**
6:  * Global Rate Limiter
7:  * 100 requests per 15 minutes per IP — applied to all /api/ routes
8:  */
9: const globalLimiter = rateLimit({
10:   windowMs: 15 * 60 * 1000, // 15 minutes
11:   max:      100,
12:   standardHeaders: true,  // Return rate limit info in `RateLimit-*` headers
13:   legacyHeaders:   false, // Disable `X-RateLimit-*` headers
14:   message: {
15:     success: false,
16:     error: {
17:       code:    'RATE_LIMIT_EXCEEDED',
18:       message: 'Too many requests from this IP. Please try again in 15 minutes.',
19:     },
20:   },
21:   skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
22: });
23: 
24: /**
25:  * Strict Limiter — for lead/email signup endpoint
26:  * 10 requests per hour per IP
27:  */
28: const strictLimiter = rateLimit({
29:   windowMs: 60 * 60 * 1000, // 1 hour
30:   max:      10,
31:   standardHeaders: true,
32:   legacyHeaders:   false,
33:   message: {
34:     success: false,
35:     error: {
36:       code:    'RATE_LIMIT_EXCEEDED',
37:       message: 'Too many signup attempts. Please try again in 1 hour.',
38:     },
39:   },
40:   skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
41: });
42: 
43: /**
44:  * Contact Form Limiter
45:  * 5 submissions per hour per IP
46:  */
47: const contactLimiter = rateLimit({
48:   windowMs: 60 * 60 * 1000, // 1 hour
49:   max:      5,
50:   standardHeaders: true,
51:   legacyHeaders:   false,
52:   message: {
53:     success: false,
54:     error: {
55:       code:    'RATE_LIMIT_EXCEEDED',
56:       message: 'Too many contact form submissions. Please try again in 1 hour.',
57:     },
58:   },
59:   skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
60: });
61: 
62: /**
63:  * Analytics Limiter
64:  * 300 requests per 15 minutes per IP
65:  * (Higher limit because every page visit + calculation sends events)
66:  */
67: const analyticsLimiter = rateLimit({
68:   windowMs: 15 * 60 * 1000,
69:   max:      300,
70:   standardHeaders: true,
71:   legacyHeaders:   false,
72:   message: {
73:     success: false,
74:     error: {
75:       code:    'RATE_LIMIT_EXCEEDED',
76:       message: 'Too many analytics events. Please slow down.',
77:     },
78:   },
79:   skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
80: });
81: 
82: const authLimiter = rateLimit({
83:   windowMs: 15 * 60 * 1000, // 15 minutes
84:   max:      15,
85:   standardHeaders: true,
86:   legacyHeaders:   false,
87:   message: {
88:     success: false,
89:     error: {
90:       code:    'RATE_LIMIT_EXCEEDED',
91:       message: 'Too many login or registration attempts. Please try again in 15 minutes.',
92:     },
93:   },
94:   skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
95: });
96: 
97: const otpLimiter = rateLimit({
98:   windowMs: 60 * 60 * 1000, // 1 hour
99:   max:      5,
100:   standardHeaders: true,
101:   legacyHeaders:   false,
102:   message: {
103:     success: false,
104:     error: {
105:       code:    'RATE_LIMIT_EXCEEDED',
106:       message: 'Too many OTP requests. Please try again in 1 hour.',
107:     },
108:   },
109:   skip: () => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
110: });
111: 
112: module.exports = {
113:   globalLimiter,
114:   strictLimiter,
115:   contactLimiter,
116:   analyticsLimiter,
117:   authLimiter,
118:   otpLimiter
119: };

(End of file - total 119 lines)
