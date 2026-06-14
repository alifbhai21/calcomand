'use strict';

const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: [true, 'eventType is required'],
      enum: {
        values: ['page_view', 'calculation_run', 'share_click', 'download_pdf', 'email_submit'],
        message: 'eventType must be one of: page_view, calculation_run, share_click, download_pdf, email_submit',
      },
    },
    toolId: {
      type: String,
      required: [true, 'toolId is required'],
      trim: true,
      lowercase: true,
    },
    sessionId:   { type: String, trim: true },
    referrer:    { type: String, trim: true },
    utmSource:   { type: String, trim: true },
    utmMedium:   { type: String, trim: true },
    utmCampaign: { type: String, trim: true },
    userAgent:   { type: String },
    ipHash:      { type: String }, // MD5 hash of IP — privacy-safe, never raw IP
    country:     { type: String, trim: true },
    deviceType: {
      type: String,
      enum: {
        values: ['mobile', 'tablet', 'desktop', 'unknown'],
        message: 'deviceType must be one of: mobile, tablet, desktop, unknown',
      },
      default: 'unknown',
    },
    pageUrl:   { type: String },
    pageTitle: { type: String },
    calculationData: {
      inputSummary:  { type: mongoose.Schema.Types.Mixed },
      outputSummary: { type: mongoose.Schema.Types.Mixed },
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Disable automatic createdAt/updatedAt — we use timestamp field directly
    timestamps: false,
  }
);

// Compound indexes for common admin dashboard queries
AnalyticsSchema.index({ toolId: 1, timestamp: -1 });
AnalyticsSchema.index({ eventType: 1, timestamp: -1 });

// TTL index — auto-delete raw events after 90 days (7,776,000 seconds)
AnalyticsSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('Analytics', AnalyticsSchema);
