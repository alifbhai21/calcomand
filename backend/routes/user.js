'use strict';

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const CalculationHistory = require('../models/CalculationHistory');
const Favorite = require('../models/Favorite');
const SavedCalculation = require('../models/SavedCalculation');
const { requireUser } = require('../middleware/auth');

// GET /api/user/profile
router.get('/profile', requireUser, async (req, res) => {
  try {
    const UserSettings = require('../models/UserSettings');
    const user = await User.findById(req.user._id).select('-password -refreshToken -otp');
    const settings = await UserSettings.findOne({ userId: req.user._id }).select('account.profilePhoto account.fullName');
    return res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        profilePhoto: settings?.account?.profilePhoto || '',
        fullName: settings?.account?.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim()
      }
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
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // Run all queries in parallel for speed
    const [
      totalCalculations,
      recentCalculations,
      favoriteCount,
      savedCount,
      thisMonthCalculations,
      topCalc,
      previousMonthCalculations,
      topFav,
      monthlyActivity,
    ] = await Promise.all([
      CalculationHistory.countDocuments({ userId }),
      CalculationHistory.find({ userId }).sort({ timestamp: -1 }).limit(5).lean(),
      Favorite.countDocuments({ userId }),
      SavedCalculation.countDocuments({ userId }),
      CalculationHistory.countDocuments({ userId, timestamp: { $gte: monthStart } }),
      CalculationHistory.aggregate([
        { $match: { userId: userId } },
        { $group: { _id: '$toolName', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      CalculationHistory.countDocuments({ userId, timestamp: { $gte: prevMonthStart, $lte: prevMonthEnd } }),
      Favorite.aggregate([
        { $match: { userId: userId } },
        { $group: { _id: '$toolId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      CalculationHistory.aggregate([
        { $match: { userId: userId, timestamp: { $gte: sixMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$timestamp' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const memberSince = req.user.createdAt || new Date();
    const ageInMs = new Date() - new Date(memberSince);
    const accountAge = Math.max(1, Math.floor(ageInMs / (1000 * 60 * 60 * 24)));
    const averageCalculationsPerDay = totalCalculations / accountAge;

    const latestCalc = recentCalculations[0];
    const lastCalcDate = latestCalc ? latestCalc.timestamp : null;
    const lastLoginDate = req.user.lastLogin || req.user.createdAt;
    const lastActivity = lastCalcDate && lastCalcDate > lastLoginDate ? lastCalcDate : lastLoginDate;

    const profileInfo = {
      name: `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || 'User',
      email: req.user.email,
      memberSince,
      lastLogin: req.user.lastLogin
    };

    const usageTrend = previousMonthCalculations > 0
      ? Math.round(((thisMonthCalculations - previousMonthCalculations) / previousMonthCalculations) * 100)
      : thisMonthCalculations > 0 ? 100 : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalCalculations,
        recentCalculations,
        accountAge,
        lastActivity,
        profileInfo,
        favoriteCount,
        savedCount,
        thisMonthCalculations,
        previousMonthCalculations,
        usageTrend,
        averageCalculationsPerDay,
        mostUsedCalculator: topCalc[0]?._id || null,
        favoriteTool: topFav[0]?._id || null,
        monthlyActivity,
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
