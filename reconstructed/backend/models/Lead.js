'use strict';

const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    sourceTool: {
      type: String,
      trim: true,
      lowercase: true,
    },
    sourceUrl: { type: String, trim: true },
    leadMagnet: {
      type: String,
      enum: {
        values: ['save_calculation', 'newsletter', 'pdf_download', 'tax_guide'],
        message: 'leadMagnet must be one of: save_calculation, newsletter, pdf_download, tax_guide',
      },
    },
    isVerified:    { type: Boolean, default: false },
    isSubscribed:  { type: Boolean, default: true },
    unsubscribedAt: { type: Date },
    country:       { type: String, trim: true },
    consentGiven: {
      type: Boolean,
      required: [true, 'consentGiven is required'],
    },
    consentTimestamp: { type: Date, default: Date.now },
    ipHash:  { type: String }, // MD5 hash — never raw IP
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: false,
  }
);

// Index for common queries
LeadSchema.index({ sourceTool: 1 });
LeadSchema.index({ createdAt: -1 });
LeadSchema.index({ isSubscribed: 1 });

module.exports = mongoose.model('Lead', LeadSchema);
