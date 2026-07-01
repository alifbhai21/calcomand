
1: 'use strict';
2: 
3: const crypto = require('crypto');
4: const jwt = require('jsonwebtoken');
5: const User = require('../models/User');
6: 
7: // Timing-safe admin comparison for x-admin-secret header
8: function requireAdminHeader(req, res, next) {
9:   const adminSecret = process.env.ADMIN_SECRET;
10: 
11:   if (!adminSecret) {
12:     console.error('❌ ADMIN_SECRET environment variable is not set');
13:     return res.status(500).json({
14:       success: false,
15:       error: { code: 'INTERNAL_ERROR', message: 'Server configuration error' }
16:     });
17:   }
18: 
19:   const providedSecret = req.headers['x-admin-secret'];
20: 
21:   if (!providedSecret) {
22:     return res.status(401).json({
23:       success: false,
24:       error: { code: 'UNAUTHORIZED', message: 'Admin authentication required. Provide x-admin-secret header.' }
25:     });
26:   }
27: 
28:   try {
29:     const adminBuf = Buffer.from(adminSecret);
30:     const providedBuf = Buffer.from(providedSecret);
31: 
32:     if (adminBuf.length !== providedBuf.length) {
33:       return res.status(401).json({
34:         success: false,
35:         error: { code: 'UNAUTHORIZED', message: 'Invalid admin secret' }
36:       });
37:     }
38: 
39:     const isValid = crypto.timingSafeEqual(adminBuf, providedBuf);
40: 
41:     if (!isValid) {
42:       return res.status(401).json({
43:         success: false,
44:         error: { code: 'UNAUTHORIZED', message: 'Invalid admin secret' }
45:       });
46:     }
47: 
48:     next();
49:   } catch {
50:     return res.status(401).json({
51:       success: false,
52:       error: { code: 'UNAUTHORIZED', message: 'Invalid admin secret' }
53:     });
54:   }
55: }
56: 
57: // Authenticates standard user requests via JWT cookies or Authorization header
58: async function requireUser(req, res, next) {
59:   try {
60:     let token = req.cookies?.accessToken;
61: 
62:     if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
63:       token = req.headers.authorization.split(' ')[1];
64:     }
65: 
66:     if (!token) {
67:       return res.status(401).json({
68:         success: false,
69:         error: { code: 'UNAUTHORIZED', message: 'Authentication required. Please login.' }
70:       });
71:     }
72: 
73:     const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_jwt_secret');
74:     const user = await User.findById(decoded.id).select('-password');
75: 
76:     if (!user) {
77:       return res.status(401).json({
78:         success: false,
79:         error: { code: 'UNAUTHORIZED', message: 'User session no longer valid.' }
80:       });
81:     }
82: 
83:     req.user = user;
84:     next();
85:   } catch (err) {
86:     return res.status(401).json({
87:       success: false,
88:       error: { code: 'UNAUTHORIZED', message: 'Invalid or expired authentication token.' }
89:     });
90:   }
91: }
92: 
93: // Validates user role requirements
94: function requireRole(roles) {
95:   return (req, res, next) => {
96:     if (!req.user) {
97:       return res.status(401).json({
98:         success: false,
99:         error: { code: 'UNAUTHORIZED', message: 'Authentication required.' }
100:       });
101:     }
102: 
103:     if (!roles.includes(req.user.role)) {
104:       return res.status(403).json({
105:         success: false,
106:         error: { code: 'FORBIDDEN', message: 'You do not have permission to access this resource.' }
107:       });
108:     }
109: 
110:     next();
111:   };
112: }
113: 
114: // Admin checking: accepts either x-admin-secret header OR JWT user with admin role
115: async function requireAdmin(req, res, next) {
116:   if (req.headers['x-admin-secret']) {
117:     return requireAdminHeader(req, res, next);
118:   }
119: 
120:   // Fall back to JWT user check
121:   try {
122:     let token = req.cookies?.accessToken;
123:     if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
124:       token = req.headers.authorization.split(' ')[1];
125:     }
126: 
127:     if (!token) {
128:       return res.status(401).json({
129:         success: false,
130:         error: { code: 'UNAUTHORIZED', message: 'Admin authentication required.' }
131:       });
132:     }
133: 
134:     const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_jwt_secret');
135:     const user = await User.findById(decoded.id).select('-password');
136: 
137:     if (user && (user.role === 'admin' || user.role === 'super admin')) {
138:       req.user = user;
139:       return next();
140:     }
141: 
142:     return res.status(403).json({
143:       success: false,
144:       error: { code: 'FORBIDDEN', message: 'Admin access required.' }
145:     });
146:   } catch {
147:     return res.status(401).json({
148:       success: false,
149:       error: { code: 'UNAUTHORIZED', message: 'Invalid admin credentials.' }
150:     });
151:   }
152: }
153: 
154: module.exports = {
155:   requireAdminHeader,
156:   requireUser,
157:   requireRole,
158:   requireAdmin
159: };

(End of file - total 159 lines)
