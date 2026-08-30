'use strict';

const mongoose = require('mongoose');

const CalculationHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  toolName: {
    type: String,
    required: true
  },
  inputs: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  outputs: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

CalculationHistorySchema.index({ userId: 1, timestamp: -1 });
CalculationHistorySchema.index({ userId: 1, toolName: 1 });

module.exports = mongoose.model('CalculationHistory', CalculationHistorySchema);
