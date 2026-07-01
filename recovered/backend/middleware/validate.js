
1: 'use strict';
2: 
3: /**
4:  * Input Validation Helpers
5:  *
6:  * Lightweight validation without external dependencies.
7:  * Returns structured error objects matching the API error shape.
8:  */
9: 
10: const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
11: 
12: const VALID_EVENT_TYPES = [
13:   'page_view',
14:   'calculation_run',
15:   'share_click',
16:   'download_pdf',
17:   'email_submit',
18: ];
19: 
20: const VALID_LEAD_MAGNETS = [
21:   'save_calculation',
22:   'newsletter',
23:   'pdf_download',
24:   'tax_guide',
25: ];
26: 
27: const VALID_SUBJECTS = ['bug_report', 'feature_request', 'business', 'general'];
28: 
29: /**
30:  * Sanitize a string — trim, strip null bytes, limit length
31:  */
32: function sanitizeString(value, maxLength = 500) {
33:   if (typeof value !== 'string') return '';
34:   return value.replace(/\0/g, '').trim().slice(0, maxLength);
35: }
36: 
37: /**
38:  * Validate analytics event payload
39:  */
40: function validateAnalyticsEvent(body) {
41:   const errors = {};
42: 
43:   if (!body.eventType || !VALID_EVENT_TYPES.includes(body.eventType)) {
44:     errors.eventType = [`eventType must be one of: ${VALID_EVENT_TYPES.join(', ')}`];
45:   }
46: 
47:   if (!body.toolId || typeof body.toolId !== 'string' || body.toolId.trim() === '') {
48:     errors.toolId = ['toolId is required and must be a non-empty string'];
49:   }
50: 
51:   if (Object.keys(errors).length > 0) {
52:     return { valid: false, errors };
53:   }
54: 
55:   return { valid: true };
56: }
57: 
58: /**
59:  * Validate lead subscription payload
60:  */
61: function validateLeadSubscription(body) {
62:   const errors = {};
63: 
64:   if (!body.email || !EMAIL_REGEX.test(body.email)) {
65:     errors.email = ['A valid email address is required'];
66:   }
67: 
68:   if (body.consentGiven !== true) {
69:     errors.consentGiven = ['You must agree to receive emails (consent required)'];
70:   }
71: 
72:   if (body.leadMagnet && !VALID_LEAD_MAGNETS.includes(body.leadMagnet)) {
73:     errors.leadMagnet = [`leadMagnet must be one of: ${VALID_LEAD_MAGNETS.join(', ')}`];
74:   }
75: 
76:   if (Object.keys(errors).length > 0) {
77:     return { valid: false, errors };
78:   }
79: 
80:   return { valid: true };
81: }
82: 
83: /**
84:  * Validate contact form payload
85:  */
86: function validateContact(body) {
87:   const errors = {};
88: 
89:   const name = sanitizeString(body.name, 100);
90:   if (!name || name.length < 2) {
91:     errors.name = ['name must be at least 2 characters'];
92:   }
93: 
94:   if (!body.email || !EMAIL_REGEX.test(body.email)) {
95:     errors.email = ['A valid email address is required'];
96:   }
97: 
98:   const message = sanitizeString(body.message, 2000);
99:   if (!message || message.length < 10) {
100:     errors.message = ['message must be at least 10 characters'];
101:   }
102: 
103:   if (body.subject && !VALID_SUBJECTS.includes(body.subject)) {
104:     errors.subject = [`subject must be one of: ${VALID_SUBJECTS.join(', ')}`];
105:   }
106: 
107:   if (Object.keys(errors).length > 0) {
108:     return { valid: false, errors };
109:   }
110: 
111:   return { valid: true };
112: }
113: 
114: /**
115:  * Parse and validate integer query param with min/max bounds
116:  */
117: function parseIntParam(value, defaultVal, min, max) {
118:   const parsed = parseInt(value, 10);
119:   if (isNaN(parsed)) return defaultVal;
120:   return Math.min(max, Math.max(min, parsed));
121: }
122: 
123: module.exports = {
124:   sanitizeString,
125:   validateAnalyticsEvent,
126:   validateLeadSubscription,
127:   validateContact,
128:   parseIntParam,
129:   EMAIL_REGEX,
130: };

(End of file - total 130 lines)
