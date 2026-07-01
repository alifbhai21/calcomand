
1: 'use strict';
2: 
3: const express = require('express');
4: const router = express.Router();
5: const User = require('../models/User');
6: const CalculationHistory = require('../models/CalculationHistory');
7: const { requireUser } = require('../middleware/auth');
8: 
9: // GET /api/user/profile
10: router.get('/profile', requireUser, async (req, res) => {
11:   try {
12:     const user = await User.findById(req.user._id).select('-password -refreshToken -otp');
13:     return res.status(200).json({
14:       success: true,
15:       user
16:     });
17:   } catch (err) {
18:     console.error('Fetch profile error:', err);
19:     return res.status(500).json({
20:       success: false,
21:       error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch user profile.' }
22:     });
23:   }
24: });
25: 
26: // PUT /api/user/profile
27: router.put('/profile', requireUser, async (req, res) => {
28:   try {
29:     const { firstName, lastName, email } = req.body;
30:     const user = await User.findById(req.user._id);
31: 
32:     if (!user) {
33:       return res.status(404).json({
34:         success: false,
35:         error: { code: 'NOT_FOUND', message: 'User not found.' }
36:       });
37:     }
38: 
39:     if (firstName !== undefined) user.firstName = firstName;
40:     if (lastName !== undefined) user.lastName = lastName;
41: 
42:     if (email !== undefined && email.toLowerCase() !== user.email) {
43:       // Check if new email is already taken
44:       const emailTaken = await User.findOne({ email: email.toLowerCase() });
45:       if (emailTaken) {
46:         return res.status(400).json({
47:           success: false,
48:           error: { code: 'VALIDATION_ERROR', message: 'Email address is already in use.' }
49:         });
50:       }
51:       user.email = email.toLowerCase();
52:     }
53: 
54:     await user.save();
55: 
56:     const updatedUser = {
57:       id: user._id,
58:       email: user.email,
59:       firstName: user.firstName,
60:       lastName: user.lastName,
61:       role: user.role
62:     };
63: 
64:     return res.status(200).json({
65:       success: true,
66:       message: 'Profile updated successfully.',
67:       user: updatedUser
68:     });
69:   } catch (err) {
70:     console.error('Update profile error:', err);
71:     return res.status(500).json({
72:       success: false,
73:       error: { code: 'INTERNAL_ERROR', message: 'Failed to update user profile.' }
74:     });
75:   }
76: });
77: 
78: // GET /api/user/dashboard-overview
79: router.get('/dashboard-overview', requireUser, async (req, res) => {
80:   try {
81:     const userId = req.user._id;
82: 
83:     // 1. Total calculations
84:     const totalCalculations = await CalculationHistory.countDocuments({ userId });
85: 
86:     // 2. Recent calculations (limit 5)
87:     const recentCalculations = await CalculationHistory.find({ userId })
88:       .sort({ createdAt: -1 })
89:       .limit(5);
90: 
91:     // 3. Account age in days
92:     const memberSince = req.user.createdAt || new Date();
93:     const ageInMs = new Date() - new Date(memberSince);
94:     const accountAge = Math.max(0, Math.floor(ageInMs / (1000 * 60 * 60 * 24)));
95: 
96:     // 4. Last activity
97:     const latestCalc = recentCalculations[0];
98:     const lastCalcDate = latestCalc ? latestCalc.createdAt : null;
99:     const lastLoginDate = req.user.lastLogin || req.user.createdAt;
100:     const lastActivity = lastCalcDate && lastCalcDate > lastLoginDate ? lastCalcDate : lastLoginDate;
101: 
102:     // 5. Profile info
103:     const profileInfo = {
104:       name: `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || 'User',
105:       email: req.user.email,
106:       memberSince,
107:       lastLogin: req.user.lastLogin
108:     };
109: 
110:     return res.status(200).json({
111:       success: true,
112:       data: {
113:         totalCalculations,
114:         recentCalculations,
115:         accountAge,
116:         lastActivity,
117:         profileInfo
118:       }
119:     });
120:   } catch (err) {
121:     console.error('Fetch dashboard overview error:', err);
122:     return res.status(500).json({
123:       success: false,
124:       error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch dashboard overview statistics.' }
125:     });
126:   }
127: });
128: 
129: module.exports = router;

(End of file - total 129 lines)
