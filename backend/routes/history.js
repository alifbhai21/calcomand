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

// DELETE /api/history/:id
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const entry = await CalculationHistory.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    if (!entry) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'History entry not found.' }
      });
    }
    return res.status(200).json({ success: true, message: 'History entry deleted.' });
  } catch (err) {
    console.error('Delete history error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete history entry.' }
    });
  }
});

// GET /api/history
router.get('/', requireUser, async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'desc', search = '', calculatorType = '' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const filter = { userId: req.user._id };
    if (calculatorType) filter.toolName = calculatorType;
    if (search) {
      filter.$or = [
        { toolName: { $regex: search, $options: 'i' } }
      ];
    }

    const sortDir = sort === 'asc' ? 1 : -1;
    const total = await CalculationHistory.countDocuments(filter);
    const history = await CalculationHistory.find(filter)
      .sort({ timestamp: sortDir })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        history,
        total,
        pages: Math.ceil(total / limitNum) || 1
      }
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
