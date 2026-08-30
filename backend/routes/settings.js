'use strict';

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const UserSettings = require('../models/UserSettings');
const CalculationHistory = require('../models/CalculationHistory');
const Favorite = require('../models/Favorite');
const Subscription = require('../models/Subscription');
const { requireUser } = require('../middleware/auth');

// GET /api/settings — fetch all settings (auto-create defaults)
router.get('/', requireUser, async (req, res) => {
  try {
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) {
      settings = await UserSettings.create({ userId: req.user._id });
    }
    return res.status(200).json({ success: true, settings });
  } catch (err) {
    console.error('Fetch settings error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch settings.' } });
  }
});

// PUT /api/settings — update settings (partial merge)
router.put('/', requireUser, async (req, res) => {
  try {
    const updates = req.body;
    const allowedTop = ['account', 'security', 'appearance', 'calculatorPrefs', 'notifications', 'privacy', 'api', 'backup'];
    const filtered = {};
    for (const key of allowedTop) {
      if (updates[key] && typeof updates[key] === 'object') {
        filtered[key] = updates[key];
      }
    }
    const settings = await UserSettings.findOneAndUpdate(
      { userId: req.user._id },
      { $set: filtered },
      { new: true, upsert: true }
    );
    return res.status(200).json({ success: true, message: 'Settings updated.', settings });
  } catch (err) {
    console.error('Update settings error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update settings.' } });
  }
});

// PUT /api/settings/account — update account section
router.put('/account', requireUser, async (req, res) => {
  try {
    const { fullName, username, phone, country, timezone, language, profilePhoto, email } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });

    if (fullName !== undefined) settings.account.fullName = fullName;
    if (username !== undefined) settings.account.username = username;
    if (phone !== undefined) settings.account.phone = phone;
    if (country !== undefined) settings.account.country = country;
    if (timezone !== undefined) settings.account.timezone = timezone;
    if (language !== undefined) settings.account.language = language;
    if (profilePhoto !== undefined) settings.account.profilePhoto = profilePhoto;
    await settings.save();

    if (email !== undefined && email !== req.user.email) {
      const taken = await User.findOne({ email: email.toLowerCase() });
      if (taken && taken._id.toString() !== req.user._id.toString()) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Email is already in use.' } });
      }
      await User.findByIdAndUpdate(req.user._id, { email: email.toLowerCase() });
    }

    if (fullName !== undefined) {
      const parts = fullName.trim().split(/\s+/);
      await User.findByIdAndUpdate(req.user._id, {
        firstName: parts[0] || '',
        lastName: parts.slice(1).join(' ') || ''
      });
    }

    return res.status(200).json({ success: true, message: 'Account updated.', settings });
  } catch (err) {
    console.error('Update account error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update account.' } });
  }
});

// PUT /api/settings/security/password — change password
router.put('/security/password', requireUser, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Current and new passwords are required.' } });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'New password must be at least 8 characters.' } });
    }
    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Current password is incorrect.' } });
    }
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    settings.security.lastPasswordChange = new Date();
    await settings.save();

    return res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to change password.' } });
  }
});

// PUT /api/settings/security — generic security settings update (used by frontend saveSection)
router.put('/security', requireUser, async (req, res) => {
  try {
    const { twoFactorEnabled } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    if (twoFactorEnabled !== undefined) settings.security.twoFactorEnabled = !!twoFactorEnabled;
    await settings.save();
    return res.status(200).json({ success: true, message: 'Security settings updated.', settings });
  } catch (err) {
    console.error('Update security error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update security settings.' } });
  }
});

// PUT /api/settings/security/2fa — toggle 2FA
router.put('/security/2fa', requireUser, async (req, res) => {
  try {
    const { enabled } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    settings.security.twoFactorEnabled = !!enabled;
    await settings.save();
    return res.status(200).json({ success: true, message: `Two-factor authentication ${enabled ? 'enabled' : 'disabled'}.`, settings });
  } catch (err) {
    console.error('Toggle 2FA error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update 2FA setting.' } });
  }
});

// GET /api/settings/security/sessions — login history
router.get('/security/sessions', requireUser, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('lastLogin createdAt refreshToken');
    const sessions = [];
    if (user.lastLogin) {
      sessions.push({ loginAt: user.lastLogin, label: 'Last login', current: true });
    }
    if (user.createdAt) {
      sessions.push({ loginAt: user.createdAt, label: 'Account created', current: false });
    }
    return res.status(200).json({ success: true, sessions });
  } catch (err) {
    console.error('Fetch sessions error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch sessions.' } });
  }
});

// POST /api/settings/security/logout-all — clear refresh token
router.post('/security/logout-all', requireUser, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    return res.status(200).json({ success: true, message: 'All other sessions have been logged out.' });
  } catch (err) {
    console.error('Logout all error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to logout all sessions.' } });
  }
});

// PUT /api/settings/appearance
router.put('/appearance', requireUser, async (req, res) => {
  try {
    const { theme, accentColor, fontSize, compactMode, sidebarPosition } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    if (theme !== undefined) settings.appearance.theme = theme;
    if (accentColor !== undefined) settings.appearance.accentColor = accentColor;
    if (fontSize !== undefined) settings.appearance.fontSize = fontSize;
    if (compactMode !== undefined) settings.appearance.compactMode = compactMode;
    if (sidebarPosition !== undefined) settings.appearance.sidebarPosition = sidebarPosition;
    await settings.save();
    return res.status(200).json({ success: true, message: 'Appearance updated.', settings });
  } catch (err) {
    console.error('Update appearance error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update appearance.' } });
  }
});

// PUT /api/settings/calculator-prefs
router.put('/calculator-prefs', requireUser, async (req, res) => {
  try {
    const { defaultCurrency, numberFormat, decimalPlaces, interestType, autoSave, restoreSession } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    if (defaultCurrency !== undefined) settings.calculatorPrefs.defaultCurrency = defaultCurrency;
    if (numberFormat !== undefined) settings.calculatorPrefs.numberFormat = numberFormat;
    if (decimalPlaces !== undefined) settings.calculatorPrefs.decimalPlaces = decimalPlaces;
    if (interestType !== undefined) settings.calculatorPrefs.interestType = interestType;
    if (autoSave !== undefined) settings.calculatorPrefs.autoSave = autoSave;
    if (restoreSession !== undefined) settings.calculatorPrefs.restoreSession = restoreSession;
    await settings.save();
    return res.status(200).json({ success: true, message: 'Calculator preferences updated.', settings });
  } catch (err) {
    console.error('Update calculator prefs error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update calculator preferences.' } });
  }
});

// PUT /api/settings/notifications
router.put('/notifications', requireUser, async (req, res) => {
  try {
    const { emailNotifs, pushNotifs, weeklySummary, monthlyReport, marketingEmails, securityAlerts } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    if (emailNotifs !== undefined) settings.notifications.emailNotifs = emailNotifs;
    if (pushNotifs !== undefined) settings.notifications.pushNotifs = pushNotifs;
    if (weeklySummary !== undefined) settings.notifications.weeklySummary = weeklySummary;
    if (monthlyReport !== undefined) settings.notifications.monthlyReport = monthlyReport;
    if (marketingEmails !== undefined) settings.notifications.marketingEmails = marketingEmails;
    if (securityAlerts !== undefined) settings.notifications.securityAlerts = securityAlerts;
    await settings.save();
    return res.status(200).json({ success: true, message: 'Notification preferences updated.', settings });
  } catch (err) {
    console.error('Update notifications error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update notification preferences.' } });
  }
});

// PUT /api/settings/privacy
router.put('/privacy', requireUser, async (req, res) => {
  try {
    const { profileVisibility, cookiePrefs, dataCollection } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    if (profileVisibility !== undefined) settings.privacy.profileVisibility = profileVisibility;
    if (cookiePrefs !== undefined) settings.privacy.cookiePrefs = cookiePrefs;
    if (dataCollection !== undefined) settings.privacy.dataCollection = dataCollection;
    await settings.save();
    return res.status(200).json({ success: true, message: 'Privacy settings updated.', settings });
  } catch (err) {
    console.error('Update privacy error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update privacy settings.' } });
  }
});

// POST /api/settings/api-key/regenerate
router.post('/api-key/regenerate', requireUser, async (req, res) => {
  try {
    const key = `cc_${crypto.randomBytes(32).toString('hex')}`;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    settings.api.apiKey = key;
    await settings.save();
    return res.status(200).json({ success: true, message: 'API key regenerated.', apiKey: key });
  } catch (err) {
    console.error('Regenerate API key error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to regenerate API key.' } });
  }
});

// PUT /api/settings/api — update webhook URL
router.put('/api', requireUser, async (req, res) => {
  try {
    const { webhookUrl } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    if (webhookUrl !== undefined) settings.api.webhookUrl = webhookUrl;
    await settings.save();
    return res.status(200).json({ success: true, message: 'API settings updated.', settings });
  } catch (err) {
    console.error('Update API settings error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update API settings.' } });
  }
});

// PUT /api/settings/backup
router.put('/backup', requireUser, async (req, res) => {
  try {
    const { autoBackup } = req.body;
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = await UserSettings.create({ userId: req.user._id });
    if (autoBackup !== undefined) settings.backup.autoBackup = autoBackup;
    await settings.save();
    return res.status(200).json({ success: true, message: 'Backup settings updated.', settings });
  } catch (err) {
    console.error('Update backup error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update backup settings.' } });
  }
});

// POST /api/settings/backup/export — export all user data
router.post('/backup/export', requireUser, async (req, res) => {
  try {
    const userId = req.user._id;
    const settings = await UserSettings.findOne({ userId }) || {};
    const history = await CalculationHistory.find({ userId }).sort({ timestamp: -1 }).limit(500);
    const favorites = await Favorite.find({ userId });
    const subscription = await Subscription.findOne({ userId });

    const exportData = {
      exportedAt: new Date().toISOString(),
      user: { email: req.user.email, firstName: req.user.firstName, lastName: req.user.lastName },
      settings: settings.toObject ? settings.toObject() : {},
      calculationHistory: history.map(h => ({ toolName: h.toolName, inputs: h.inputs, outputs: h.outputs, createdAt: h.timestamp })),
      favorites: favorites.map(f => f.toObject ? f.toObject() : f),
      subscription: subscription ? subscription.toObject() : null
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=calccommand-backup-${Date.now()}.json`);
    return res.status(200).json(exportData);
  } catch (err) {
    console.error('Export data error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to export data.' } });
  }
});

// POST /api/settings/danger/delete-history
router.post('/danger/delete-history', requireUser, async (req, res) => {
  try {
    const { confirm } = req.body;
    if (confirm !== 'DELETE_MY_HISTORY') {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type DELETE_MY_HISTORY to confirm.' } });
    }
    await CalculationHistory.deleteMany({ userId: req.user._id });
    return res.status(200).json({ success: true, message: 'All calculation history has been deleted.' });
  } catch (err) {
    console.error('Delete history error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete history.' } });
  }
});

// POST /api/settings/danger/remove-favorites
router.post('/danger/remove-favorites', requireUser, async (req, res) => {
  try {
    const { confirm } = req.body;
    if (confirm !== 'REMOVE_ALL_FAVORITES') {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type REMOVE_ALL_FAVORITES to confirm.' } });
    }
    await Favorite.deleteMany({ userId: req.user._id });
    return res.status(200).json({ success: true, message: 'All favorites have been removed.' });
  } catch (err) {
    console.error('Remove favorites error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to remove favorites.' } });
  }
});

// POST /api/settings/danger/reset-settings
router.post('/danger/reset-settings', requireUser, async (req, res) => {
  try {
    const { confirm } = req.body;
    if (confirm !== 'RESET_ALL_SETTINGS') {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type RESET_ALL_SETTINGS to confirm.' } });
    }
    await UserSettings.findOneAndDelete({ userId: req.user._id });
    const fresh = await UserSettings.create({ userId: req.user._id });
    return res.status(200).json({ success: true, message: 'Settings have been reset to defaults.', settings: fresh });
  } catch (err) {
    console.error('Reset settings error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to reset settings.' } });
  }
});

// POST /api/settings/danger/delete-account
router.post('/danger/delete-account', requireUser, async (req, res) => {
  try {
    const { confirm } = req.body;
    if (confirm !== 'DELETE_MY_ACCOUNT') {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type DELETE_MY_ACCOUNT to confirm.' } });
    }
    await CalculationHistory.deleteMany({ userId: req.user._id });
    await Favorite.deleteMany({ userId: req.user._id });
    await UserSettings.findOneAndDelete({ userId: req.user._id });
    await Subscription.findOneAndDelete({ userId: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    return res.status(200).json({ success: true, message: 'Account deleted successfully.' });
  } catch (err) {
    console.error('Delete account error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete account.' } });
  }
});

// GET /api/settings/subscription — get current subscription
router.get('/subscription', requireUser, async (req, res) => {
  try {
    const sub = await Subscription.findOne({ userId: req.user._id });
    return res.status(200).json({ success: true, subscription: sub || { plan: 'free', status: 'active' } });
  } catch (err) {
    console.error('Fetch subscription error:', err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch subscription.' } });
  }
});

module.exports = router;
