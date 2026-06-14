'use strict';

const express = require('express');
const router = express.Router();
const CalculationHistory = require('../models/CalculationHistory');
const { requireUser } = require('../middleware/auth');

// POST /api/history/save
router.post('/save', requireUser, async (req, res) => {
  try {
    const { toolName, inputs, outputs } = req.body;

    if (!toolName || !inputs || !outputs) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'toolName, inputs, and outputs are required.' }
      });
    }

    const historyEntry = await CalculationHistory.create({
      userId: req.user._id,
      toolName,
      inputs,
      outputs
    });

    return res.status(201).json({
      success: true,
      message: 'Calculation history saved successfully.',
      history: historyEntry
    });
  } catch (err) {
    console.error('Save history error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to save calculation history.' }
    });
  }
});

// GET /api/history
router.get('/', requireUser, async (req, res) => {
  try {
    const history = await CalculationHistory.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: history.length,
      history
    });
  } catch (err) {
    console.error('Fetch history error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve calculation history.' }
    });
  }
});

module.exports = router;
