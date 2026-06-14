'use strict';

const mongoose = require('mongoose');

const SavedCalculationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  toolId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: 'My Calculation'
  },
  inputs: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  outputs: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SavedCalculation', SavedCalculationSchema);
