'use strict';

const express = require('express');
const router = express.Router();
const Favorite = require('../models/Favorite');
const { requireUser } = require('../middleware/auth');

const Tool = require('../models/Tool');

// POST /api/favorites
router.post('/', requireUser, async (req, res) => {
  try {
    const { toolId } = req.body;

    if (!toolId) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'toolId is required.' }
      });
    }

    // Verify that the tool actually exists
    const toolExists = await Tool.findOne({ toolId: toolId.toLowerCase().trim() });
    if (!toolExists) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Tool '${toolId}' does not exist.` }
      });
    }

    // Check if duplicate
    const existing = await Favorite.findOne({ userId: req.user._id, toolId });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Tool is already in favorites.',
        favorite: existing
      });
    }

    const fav = await Favorite.create({
      userId: req.user._id,
      toolId
    });

    return res.status(201).json({
      success: true,
      message: 'Tool added to favorites.',
      favorite: fav
    });
  } catch (err) {
    console.error('Add favorite error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to save favorite.' }
    });
  }
});

// GET /api/favorites
router.get('/', requireUser, async (req, res) => {
  try {
    const favorites = await Favorite.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: favorites.length,
      favorites
    });
  } catch (err) {
    console.error('Fetch favorites error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch favorites.' }
    });
  }
});

// DELETE /api/favorites/:id
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if the id is toolId or ObjectId to be robust
    let query = { userId: req.user._id };
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = id;
    } else {
      query.toolId = id; // Allow deleting by slug/toolId e.g. 'loan-emi-calculator'
    }

    const fav = await Favorite.findOneAndDelete(query);

    if (!fav) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Favorite not found.' }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Tool removed from favorites.'
    });
  } catch (err) {
    console.error('Delete favorite error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete favorite.' }
    });
  }
});

module.exports = router;
