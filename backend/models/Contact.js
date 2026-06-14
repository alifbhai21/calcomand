'use strict';

const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      minlength: [2, 'name must be at least 2 characters'],
      maxlength: [100, 'name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'email is required'],
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    subject: {
      type: String,
      enum: {
        values: ['bug_report', 'feature_request', 'business', 'general'],
        message: 'subject must be one of: bug_report, feature_request, business, general',
      },
      default: 'general',
    },
    message: {
      type: String,
      required: [true, 'message is required'],
      trim: true,
      minlength: [10, 'message must be at least 10 characters'],
      maxlength: [2000, 'message cannot exceed 2000 characters'],
    },
    toolId: {
      type: String,
      trim: true,
      lowercase: true,
    },
    status: {
      type: String,
      enum: {
        values: ['new', 'read', 'replied', 'closed'],
        message: 'status must be one of: new, read, replied, closed',
      },
      default: 'new',
    },
    ipHash:   { type: String }, // MD5 hash — never raw IP
    honeypot: { type: String }, // If filled = spam bot — stored for audit
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: false,
  }
);

// Indexes
ContactSchema.index({ status: 1 });
ContactSchema.index({ createdAt: -1 });
ContactSchema.index({ email: 1 });

module.exports = mongoose.model('Contact', ContactSchema);
