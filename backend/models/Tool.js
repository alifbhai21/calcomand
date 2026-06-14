'use strict';

const mongoose = require('mongoose');

const ToolSchema = new mongoose.Schema(
  {
    // ── Identity ──────────────────────────────────────────────────────────
    toolId: {
      type: String,
      required: [true, 'toolId is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },

    // ── SEO Fields ────────────────────────────────────────────────────────
    seo: {
      title:           { type: String, maxlength: 60 },
      metaDescription: { type: String, maxlength: 160 },
      h1:              { type: String },
      primaryKeyword:  { type: String },
      keywords:        [{ type: String }],
      canonicalUrl:    { type: String },
    },

    // ── Tool Metadata ─────────────────────────────────────────────────────
    category: {
      type: String,
      required: [true, 'category is required'],
      enum: {
        values: ['basic', 'investment', 'loan', 'mortgage', 'tax'],
        message: 'category must be one of: basic, investment, loan, mortgage, tax',
      },
    },
    tier: {
      type: Number,
      enum: {
        values: [1, 2, 3, 4],
        message: 'tier must be 1, 2, 3, or 4',
      },
    },
    description:     { type: String, trim: true },
    longDescription: { type: String, trim: true },

    // ── Business Intelligence ─────────────────────────────────────────────
    estimatedMonthlySessions: { type: Number, min: 0 },
    cpc:          { type: Number, min: 0 },
    searchVolume: { type: String },

    // ── Status ────────────────────────────────────────────────────────────
    isLive:      { type: Boolean, default: false },
    isIndexable: { type: Boolean, default: true },

    // ── Internal Linking ──────────────────────────────────────────────────
    relatedTools: [{ type: String }],

    // ── FAQ Content ───────────────────────────────────────────────────────
    faqs: [
      {
        question: { type: String, required: true },
        answer:   { type: String, required: true },
      },
    ],

    // ── Display ───────────────────────────────────────────────────────────
    icon:  { type: String },
    order: { type: Number, min: 0 },
  },
  {
    timestamps: true, // adds createdAt + updatedAt automatically
  }
);

// Indexes
ToolSchema.index({ category: 1 });
ToolSchema.index({ tier: 1 });
ToolSchema.index({ isLive: 1 });
ToolSchema.index({ order: 1 });

module.exports = mongoose.model('Tool', ToolSchema);
