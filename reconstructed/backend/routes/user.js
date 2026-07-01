
'use strict';

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const CalculationHistory = require('../models/CalculationHistory');
const { requireUser } = require('../middleware/auth');

// GET /api/user/profile
router.get('/profile', requireUser, async (req, res) => {
try {
const user = await User.findById(req.user._id).select('-password -refreshToken -otp');
return res.status(200).json({
success: true,
user
});
} catch (err) {
console.error('Fetch profile error:', err);
return res.status(500).json({
success: false,
error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch user profile.' }
});
}
});

// PUT /api/user/profile
router.put('/profile', requireUser, async (req, res) => {
try {
const { firstName, lastName, email } = req.body;
const user = await User.findById(req.user._id);

if (!user) {
return res.status(404).json({
success: false,
error: { code: 'NOT_FOUND', message: 'User not found.' }
});
}

if (firstName !== undefined) user.firstName = firstName;
if (lastName !== undefined) user.lastName = lastName;

if (email !== undefined && email.toLowerCase() !== user.email) {
// Check if new email is already taken
const emailTaken = await User.findOne({ email: email.toLowerCase() });
if (emailTaken) {
return res.status(400).json({
success: false,
error: { code: 'VALIDATION_ERROR', message: 'Email address is already in use.' }
});
}
user.email = email.toLowerCase();
}

await user.save();

const updatedUser = {
id: user._id,
email: user.email,
firstName: user.firstName,
lastName: user.lastName,
role: user.role
};

return res.status(200).json({
success: true,
message: 'Profile updated successfully.',
user: updatedUser
});
} catch (err) {
console.error('Update profile error:', err);
return res.status(500).json({
success: false,
error: { code: 'INTERNAL_ERROR', message: 'Failed to update user profile.' }
});
}
});

// GET /api/user/dashboard-overview
router.get('/dashboard-overview', requireUser, async (req, res) => {
try {
const userId = req.user._id;

// 1. Total calculations
const totalCalculations = await CalculationHistory.countDocuments({ userId });

// 2. Recent calculations (limit 5)
const recentCalculations = await CalculationHistory.find({ userId })
.sort({ createdAt: -1 })
.limit(5);

// 3. Account age in days
const memberSince = req.user.createdAt || new Date();
const ageInMs = new Date() - new Date(memberSince);
const accountAge = Math.max(0, Math.floor(ageInMs / (1000 * 60 * 60 * 24)));

// 4. Last activity
const latestCalc = recentCalculations[0];
const lastCalcDate = latestCalc ? latestCalc.createdAt : null;
const lastLoginDate = req.user.lastLogin || req.user.createdAt;
const lastActivity = lastCalcDate && lastCalcDate > lastLoginDate ? lastCalcDate : lastLoginDate;

// 5. Profile info
const profileInfo = {
name: `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || 'User',
email: req.user.email,
memberSince,
lastLogin: req.user.lastLogin
};

return res.status(200).json({
success: true,
data: {
totalCalculations,
recentCalculations,
accountAge,
lastActivity,
profileInfo
}
});
} catch (err) {
console.error('Fetch dashboard overview error:', err);
return res.status(500).json({
success: false,
error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch dashboard overview statistics.' }
});
}
});

module.exports = router;
