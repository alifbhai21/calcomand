
1: 'use strict';
2: 
3: const express = require('express');
4: const router = express.Router();
5: const bcrypt = require('bcryptjs');
6: const jwt = require('jsonwebtoken');
7: const User = require('../models/User');
8: const { requireUser } = require('../middleware/auth');
9: const { authLimiter } = require('../middleware/rateLimit');
10: 
11: const JWT_SECRET = process.env.JWT_SECRET || 'fallback_jwt_secret';
12: const REFRESH_JWT_SECRET = process.env.REFRESH_JWT_SECRET || 'fallback_refresh_jwt_secret';
13: 
14: // Cookie options helper
15: const cookieOptions = {
16:   httpOnly: true,
17:   secure: process.env.NODE_ENV === 'production',
18:   sameSite: 'lax',
19:   path: '/'
20: };
21: 
22: // POST /api/auth/register
23: router.post('/register', authLimiter, async (req, res) => {
24:   try {
25:     const { email, password, firstName, lastName } = req.body;
26: 
27:     if (typeof email !== 'string' || typeof password !== 'string') {
28:       return res.status(400).json({
29:         success: false,
30:         error: { code: 'VALIDATION_ERROR', message: 'Email and password must be strings.' }
31:       });
32:     }
33: 
34:     if (!email.trim() || !password.trim()) {
35:       return res.status(400).json({
36:         success: false,
37:         error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' }
38:       });
39:     }
40: 
41:     const existingUser = await User.findOne({ email });
42:     if (existingUser) {
43:       return res.status(400).json({
44:         success: false,
45:         error: { code: 'VALIDATION_ERROR', message: 'Email is already registered.' }
46:       });
47:     }
48: 
49:     const hashedPassword = await bcrypt.hash(password, 10);
50:     const user = await User.create({
51:       email,
52:       password: hashedPassword,
53:       firstName,
54:       lastName
55:     });
56: 
57:     return res.status(201).json({
58:       success: true,
59:       message: 'User registered successfully.',
60:       user: { id: user._id, email: user.email, role: user.role }
61:     });
62:   } catch (err) {
63:     console.error('Registration error:', err);
64:     return res.status(500).json({
65:       success: false,
66:       error: { code: 'INTERNAL_ERROR', message: 'Failed to register user.' }
67:     });
68:   }
69: });
70: 
71: // POST /api/auth/login
72: router.post('/login', authLimiter, async (req, res) => {
73:   try {
74:     const { email, password } = req.body;
75: 
76:     if (typeof email !== 'string' || typeof password !== 'string') {
77:       return res.status(400).json({
78:         success: false,
79:         error: { code: 'VALIDATION_ERROR', message: 'Email and password must be strings.' }
80:       });
81:     }
82: 
83:     if (!email.trim() || !password.trim()) {
84:       return res.status(400).json({
85:         success: false,
86:         error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' }
87:       });
88:     }
89: 
90:     const user = await User.findOne({ email });
91:     if (!user) {
92:       return res.status(401).json({
93:         success: false,
94:         error: { code: 'UNAUTHORIZED', message: 'Invalid email or password.' }
95:       });
96:     }
97: 
98:     const isMatch = await bcrypt.compare(password, user.password);
99:     if (!isMatch) {
100:       return res.status(401).json({
101:         success: false,
102:         error: { code: 'UNAUTHORIZED', message: 'Invalid email or password.' }
103:       });
104:     }
105: 
106:     // Generate JWT Access Token (expires in 15m)
107:     const accessToken = jwt.sign(
108:       { id: user._id, role: user.role },
109:       JWT_SECRET,
110:       { expiresIn: '15m' }
111:     );
112: 
113:     // Generate JWT Refresh Token (expires in 7d)
114:     const refreshToken = jwt.sign(
115:       { id: user._id },
116:       REFRESH_JWT_SECRET,
117:       { expiresIn: '7d' }
118:     );
119: 
120:     // Save refresh token and update last login time
121:     user.refreshToken = refreshToken;
122:     user.lastLogin = new Date();
123:     await user.save();
124: 
125:     // Set cookie headers
126:     res.cookie('accessToken', accessToken, {
127:       ...cookieOptions,
128:       maxAge: 15 * 60 * 1000 // 15 minutes
129:     });
130: 
131:     res.cookie('refreshToken', refreshToken, {
132:       ...cookieOptions,
133:       maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
134:     });
135: 
136:     return res.status(200).json({
137:       success: true,
138:       message: 'Login successful.',
139:       user: {
140:         id: user._id,
141:         email: user.email,
142:         role: user.role,
143:         firstName: user.firstName,
144:         lastName: user.lastName
145:       }
146:     });
147:   } catch (err) {
148:     console.error('Login error:', err);
149:     return res.status(500).json({
150:       success: false,
151:       error: { code: 'INTERNAL_ERROR', message: 'An internal server error occurred.' }
152:     });
153:   }
154: });
155: 
156: // POST /api/auth/logout
157: router.post('/logout', async (req, res) => {
158:   try {
159:     let token = req.cookies?.accessToken;
160:     if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
161:       token = req.headers.authorization.split(' ')[1];
162:     }
163: 
164:     if (token) {
165:       try {
166:         const decoded = jwt.verify(token, JWT_SECRET);
167:         const user = await User.findById(decoded.id);
168:         if (user) {
169:           user.refreshToken = null;
170:           await user.save();
171:         }
172:       } catch (e) {
173:         // Token verification failed or user doesn't exist, ignore
174:       }
175:     }
176: 
177:     res.clearCookie('accessToken', cookieOptions);
178:     res.clearCookie('refreshToken', cookieOptions);
179: 
180:     return res.status(200).json({
181:       success: true,
182:       message: 'Logged out successfully.'
183:     });
184:   } catch (err) {
185:     console.error('Logout error:', err);
186:     return res.status(500).json({
187:       success: false,
188:       error: { code: 'INTERNAL_ERROR', message: 'Failed to logout.' }
189:     });
190:   }
191: });
192: 
193: // GET /api/auth/me
194: router.get('/me', requireUser, async (req, res) => {
195:   return res.status(200).json({
196:     success: true,
197:     user: req.user
198:   });
199: });
200: 
201: module.exports = router;

(End of file - total 201 lines)
