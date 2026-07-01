'use strict';

const express = require('express');
const router = express.Router();
const User = require('../models/User');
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

module.exports = router;
