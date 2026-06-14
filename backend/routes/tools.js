'use strict';

const express = require('express');
const router  = express.Router();
const Tool    = require('../models/Tool');
const { buildErrorResponse } = require('../utils/helpers');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tools
// Returns all live tools.
// Optional filters: ?category=loan  ?tier=2
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const filter = { isLive: true };

    // Optional category filter
    const validCategories = ['basic', 'investment', 'loan', 'mortgage', 'tax'];
    if (req.query.category) {
      if (typeof req.query.category !== 'string') {
        return res.status(400).json(
          buildErrorResponse('VALIDATION_ERROR', 'category query parameter must be a string')
        );
      }
      const cat = req.query.category.toLowerCase().trim();
      if (!validCategories.includes(cat)) {
        return res.status(400).json(
          buildErrorResponse('VALIDATION_ERROR', `category must be one of: ${validCategories.join(', ')}`)
        );
      }
      filter.category = cat;
    }

    // Optional tier filter
    if (req.query.tier) {
      if (typeof req.query.tier !== 'string') {
        return res.status(400).json(
          buildErrorResponse('VALIDATION_ERROR', 'tier query parameter must be a string representing an integer')
        );
      }
      const tier = parseInt(req.query.tier, 10);
      if (![1, 2, 3, 4].includes(tier)) {
        return res.status(400).json(
          buildErrorResponse('VALIDATION_ERROR', 'tier must be 1, 2, 3, or 4')
        );
      }
      filter.tier = tier;
    }

    const tools = await Tool.find(filter, {
      // Only return the fields needed for the homepage card
      toolId:       1,
      name:         1,
      slug:         1,
      description:  1,
      category:     1,
      tier:         1,
      icon:         1,
      order:        1,
      cpc:          1,
      searchVolume: 1,
      _id:          0,
    })
      .sort({ order: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count:   tools.length,
      tools,
    });
  } catch (err) {
    console.error('GET /api/tools error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch tools')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tools/:toolId/related
// Returns related tools for the internal linking section.
//
// IMPORTANT: This route MUST be defined BEFORE /:slug to avoid Express
// matching "/:slug" with slug = "loan-emi-calculator" when the URL is
// "/loan-emi-calculator/related". Express does correctly distinguish between
// one-segment and two-segment paths, but explicit ordering is safer and clearer.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:toolId/related', async (req, res) => {
  try {
    const toolId = req.params.toolId.toLowerCase().trim();

    // Find the parent tool to get its relatedTools array
    const parentTool = await Tool.findOne(
      { toolId, isLive: true },
      { relatedTools: 1 }
    ).lean();

    if (!parentTool) {
      return res.status(404).json(
        buildErrorResponse('NOT_FOUND', `Tool '${toolId}' not found or is not live`)
      );
    }

    if (!parentTool.relatedTools || parentTool.relatedTools.length === 0) {
      return res.status(200).json({ success: true, relatedTools: [] });
    }

    const relatedTools = await Tool.find(
      { toolId: { $in: parentTool.relatedTools }, isLive: true },
      { toolId: 1, name: 1, slug: 1, icon: 1, description: 1, category: 1, _id: 0 }
    )
      .sort({ order: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      relatedTools,
    });
  } catch (err) {
    console.error('GET /api/tools/:toolId/related error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch related tools')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tools/:slug
// Returns full tool data including SEO fields and FAQs.
// Must be defined AFTER /:toolId/related to avoid route conflicts.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:slug', async (req, res) => {
  try {
    const slug = req.params.slug.toLowerCase().trim();

    const tool = await Tool.findOne(
      { slug, isLive: true },
      { __v: 0 }
    ).lean();

    if (!tool) {
      return res.status(404).json(
        buildErrorResponse('NOT_FOUND', `Tool '${slug}' not found or is not live`)
      );
    }

    return res.status(200).json({
      success: true,
      tool,
    });
  } catch (err) {
    console.error('GET /api/tools/:slug error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch tool')
    );
  }
});

module.exports = router;
