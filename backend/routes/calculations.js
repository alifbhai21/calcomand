'use strict';

const express = require('express');
const router = express.Router();
const SavedCalculation = require('../models/SavedCalculation');
const { requireUser } = require('../middleware/auth');

// POST /api/calculations/save
router.post('/save', requireUser, async (req, res) => {
  try {
    const { toolId, title, inputs, outputs } = req.body;

    if (!toolId || !inputs || !outputs) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'toolId, inputs, and outputs are required.' }
      });
    }

    const savedCalc = await SavedCalculation.create({
      userId: req.user._id,
      toolId,
      title: title || 'Saved Calculation',
      inputs,
      outputs
    });

    return res.status(201).json({
      success: true,
      message: 'Calculation saved permanently.',
      calculation: savedCalc
    });
  } catch (err) {
    console.error('Save calculation error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to save calculation.' }
    });
  }
});

// GET /api/calculations
router.get('/', requireUser, async (req, res) => {
  try {
    const calculations = await SavedCalculation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: calculations.length,
      calculations
    });
  } catch (err) {
    console.error('Fetch calculations error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch saved calculations.' }
    });
  }
});

// DELETE /api/calculations/:id
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;

    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Invalid calculation ID format.' }
      });
    }

    const calc = await SavedCalculation.findOneAndDelete({ _id: id, userId: req.user._id });

    if (!calc) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Saved calculation not found or not owned by user.' }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Saved calculation deleted successfully.'
    });
  } catch (err) {
    console.error('Delete calculation error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete saved calculation.' }
    });
  }
});

module.exports = router;
