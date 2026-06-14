'use strict';

const express = require('express');
const router = express.Router();
const Tool = require('../models/Tool');

// GET /api/search?q=loan
router.get('/', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === '') {
      return res.status(200).json({
        success: true,
        count: 0,
        tools: []
      });
    }

    // Escape special regex characters to prevent syntax crashes
    const escapedQ = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedQ, 'i');

    const tools = await Tool.find({
      isLive: true,
      $or: [
        { name: regex },
        { toolId: regex },
        { description: regex },
        { 'seo.primaryKeyword': regex },
        { 'seo.keywords': regex }
      ]
    }).select('toolId name slug description category icon order cpc searchVolume');

    return res.status(200).json({
      success: true,
      count: tools.length,
      tools
    });
  } catch (err) {
    console.error('Search error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to search calculator tools.' }
    });
  }
});

module.exports = router;
