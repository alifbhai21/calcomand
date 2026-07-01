'use strict';

const mongoose = require('mongoose');

const UserSettingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  account: {
    fullName: { type: String, default: '' },
    username: { type: String, default: '', sparse: true },
    phone: { type: String, default: '' },
    country: { type: String, default: '' },
    timezone: { type: String, default: 'UTC' },
    language: { type: String, default: 'en' },
    profilePhoto: { type: String, default: '' }
  },
  security: {
    twoFactorEnabled: { type: Boolean, default: false },
    lastPasswordChange: { type: Date }
  },
  appearance: {
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
    accentColor: { type: String, default: '#14B8A6' },
    fontSize: { type: Number, default: 14, min: 12, max: 18 },
    compactMode: { type: Boolean, default: false },
    sidebarPosition: { type: String, enum: ['left', 'right'], default: 'left' }
  },
  calculatorPrefs: {
    defaultCurrency: { type: String, default: 'USD' },
    numberFormat: { type: String, enum: ['us', 'eu', 'in', 'uk'], default: 'us' },
    decimalPlaces: { type: Number, default: 2, min: 0, max: 6 },
    interestType: { type: String, enum: ['simple', 'compound'], default: 'compound' },
    autoSave: { type: Boolean, default: true },
    restoreSession: { type: Boolean, default: true }
  },
  notifications: {
    emailNotifs: { type: Boolean, default: true },
    pushNotifs: { type: Boolean, default: true },
    weeklySummary: { type: Boolean, default: false },
    monthlyReport: { type: Boolean, default: false },
    marketingEmails: { type: Boolean, default: false },
    securityAlerts: { type: Boolean, default: true }
  },
  privacy: {
    profileVisibility: { type: String, enum: ['public', 'private'], default: 'private' },
    cookiePrefs: { type: String, enum: ['all', 'essential', 'none'], default: 'all' },
    dataCollection: { type: Boolean, default: true }
  },
  api: {
    apiKey: { type: String, default: '' },
    webhookUrl: { type: String, default: '' }
  },
  backup: {
    autoBackup: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

UserSettingsSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('UserSettings', UserSettingsSchema);
