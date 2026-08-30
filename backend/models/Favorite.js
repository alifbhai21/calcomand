'use strict';

const mongoose = require('mongoose');

const FavoriteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  toolId: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure a user can only favorite a tool once
FavoriteSchema.index({ userId: 1, toolId: 1 }, { unique: true });
FavoriteSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Favorite', FavoriteSchema);
