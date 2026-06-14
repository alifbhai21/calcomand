'use strict';

const mongoose = require('mongoose');
const crypto   = require('crypto');

const CalculationSchema = new mongoose.Schema(
  {
    shareToken: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(6).toString('hex'), // e.g. "a1b2c3d4e5f6" — 12 chars
    },
    toolId: {
      type: String,
      required: [true, 'toolId is required'],
      trim: true,
      lowercase: true,
    },
    email:     { type: String, trim: true, lowercase: true },
    sessionId: { type: String, trim: true },
    inputs:    { type: mongoose.Schema.Types.Mixed },
    outputs:   { type: mongoose.Schema.Types.Mixed },
    toolName:  { type: String, trim: true },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
      trim: true,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    },
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: false,
  }
);

// TTL index — MongoDB auto-deletes when expiresAt is reached
CalculationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
CalculationSchema.index({ shareToken: 1 });
CalculationSchema.index({ toolId: 1 });
CalculationSchema.index({ sessionId: 1 });

module.exports = mongoose.model('Calculation', CalculationSchema);
