'use strict';

const mongoose = require('mongoose');

const ToolStatsSchema = new mongoose.Schema(
  {
    toolId: {
      type: String,
      required: [true, 'toolId is required'],
      trim: true,
      lowercase: true,
    },
    date: {
      type: String,
      required: [true, 'date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'date must be in YYYY-MM-DD format'],
    },

    // ── Daily Counters ────────────────────────────────────────────────────
    pageViews:      { type: Number, default: 0, min: 0 },
    uniqueSessions: { type: Number, default: 0, min: 0 },
    calculations:   { type: Number, default: 0, min: 0 },
    shares:         { type: Number, default: 0, min: 0 },
    pdfDownloads:   { type: Number, default: 0, min: 0 },

    // ── Device Breakdown ──────────────────────────────────────────────────
    mobileViews:  { type: Number, default: 0, min: 0 },
    desktopViews: { type: Number, default: 0, min: 0 },
    tabletViews:  { type: Number, default: 0, min: 0 },

    // ── Traffic Sources ───────────────────────────────────────────────────
    organicTraffic:  { type: Number, default: 0, min: 0 },
    socialTraffic:   { type: Number, default: 0, min: 0 },
    directTraffic:   { type: Number, default: 0, min: 0 },
    referralTraffic: { type: Number, default: 0, min: 0 },

    topCountries: [
      {
        country: { type: String },
        count:   { type: Number, default: 0, min: 0 },
      },
    ],

    updatedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: false,
  }
);

// Unique constraint: one record per tool per day
ToolStatsSchema.index({ toolId: 1, date: 1 }, { unique: true });
ToolStatsSchema.index({ date: -1 });

module.exports = mongoose.model('ToolStats', ToolStatsSchema);
