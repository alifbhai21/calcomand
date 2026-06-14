'use strict';

const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');

const Tool      = require('../models/Tool');
const Analytics = require('../models/Analytics');
const ToolStats = require('../models/ToolStats');
const Lead      = require('../models/Lead');
const Contact   = require('../models/Contact');

const { requireAdmin }        = require('../middleware/auth');
const { parseIntParam } = require('../middleware/validate');
const { buildErrorResponse }  = require('../utils/helpers');

// All admin routes require authentication
router.use(requireAdmin);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/dashboard
// High-level dashboard stats — counts, recent activity, DB health.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/dashboard', async (req, res) => {
  try {
    const days = parseIntParam(req.query.days, 30, 1, 365);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().slice(0, 10);

    // Run all queries in parallel for speed
    const [
      totalTools,
      liveTools,
      totalLeads,
      newLeads,
      totalContacts,
      openContacts,
      [siteSummary],
      recentContacts,
      topTools,
    ] = await Promise.all([
      Tool.countDocuments(),
      Tool.countDocuments({ isLive: true }),
      Lead.countDocuments(),
      Lead.countDocuments({ createdAt: { $gte: startDate } }),
      Contact.countDocuments(),
      Contact.countDocuments({ status: 'new' }),
      ToolStats.aggregate([
        { $match: { date: { $gte: startDateStr } } },
        {
          $group: {
            _id:               null,
            totalPageViews:    { $sum: '$pageViews' },
            totalCalculations: { $sum: '$calculations' },
            totalShares:       { $sum: '$shares' },
          },
        },
      ]),
      Contact.find({ status: 'new' }, { name: 1, email: 1, subject: 1, createdAt: 1, _id: 1 })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      ToolStats.aggregate([
        { $match: { date: { $gte: startDateStr } } },
        {
          $group: {
            _id:        '$toolId',
            totalViews: { $sum: '$pageViews' },
            totalCalcs: { $sum: '$calculations' },
          },
        },
        { $sort: { totalViews: -1 } },
        { $limit: 5 },
      ]),
    ]);

    // MongoDB connection info
    const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];

    return res.status(200).json({
      success: true,
      period:  `Last ${days} days`,
      tools: {
        total: totalTools,
        live:  liveTools,
        draft: totalTools - liveTools,
      },
      leads: {
        total: totalLeads,
        newInPeriod: newLeads,
      },
      contacts: {
        total: totalContacts,
        open:  openContacts,
        recent: recentContacts,
      },
      traffic: {
        totalPageViews:    siteSummary?.totalPageViews    || 0,
        totalCalculations: siteSummary?.totalCalculations || 0,
        totalShares:       siteSummary?.totalShares       || 0,
      },
      topTools,
      db: {
        status: dbState[mongoose.connection.readyState] || 'unknown',
        host:   mongoose.connection.host   || 'unknown',
        name:   mongoose.connection.name   || 'unknown',
      },
    });
  } catch (err) {
    console.error('GET /api/admin/dashboard error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch dashboard data')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/tools
// All tools (including draft/unlive) for admin management.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/tools', async (req, res) => {
  try {
    const tools = await Tool.find({}, { __v: 0 })
      .sort({ order: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count:   tools.length,
      tools,
    });
  } catch (err) {
    console.error('GET /api/admin/tools error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch tools')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/tools/:toolId/toggle
// Toggle isLive status for a tool.
// ─────────────────────────────────────────────────────────────────────────────
router.patch('/tools/:toolId/toggle', async (req, res) => {
  try {
    const toolId = req.params.toolId.toLowerCase().trim();

    const tool = await Tool.findOne({ toolId });
    if (!tool) {
      return res.status(404).json(
        buildErrorResponse('NOT_FOUND', `Tool '${toolId}' not found`)
      );
    }

    tool.isLive = !tool.isLive;
    await tool.save();

    return res.status(200).json({
      success: true,
      message: `Tool '${toolId}' is now ${tool.isLive ? 'live' : 'draft'}`,
      tool: { toolId: tool.toolId, name: tool.name, isLive: tool.isLive },
    });
  } catch (err) {
    console.error('PATCH /api/admin/tools/:toolId/toggle error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to toggle tool status')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/leads?page=1&limit=50
// Paginated list of email leads.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/leads', async (req, res) => {
  try {
    const page  = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 50, 1, 200);
    const skip  = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      Lead.find({}, { ipHash: 0, __v: 0 })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Lead.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      limit,
      pages:  Math.ceil(total / limit),
      leads,
    });
  } catch (err) {
    console.error('GET /api/admin/leads error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch leads')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/contacts?status=new&page=1&limit=20
// Paginated list of contact form submissions.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/contacts', async (req, res) => {
  try {
    const page  = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip  = (page - 1) * limit;

    const filter = {};
    if (req.query.status) {
      const validStatuses = ['new', 'read', 'replied', 'closed'];
      if (validStatuses.includes(req.query.status)) {
        filter.status = req.query.status;
      }
    }

    const [contacts, total] = await Promise.all([
      Contact.find(filter, { ipHash: 0, honeypot: 0, __v: 0 })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Contact.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      limit,
      pages:    Math.ceil(total / limit),
      contacts,
    });
  } catch (err) {
    console.error('GET /api/admin/contacts error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch contacts')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/contacts/:id/status
// Update contact status (new → read → replied → closed)
// Body: { "status": "read" }
// ─────────────────────────────────────────────────────────────────────────────
router.patch('/contacts/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const newStatus = req.body.status;
    const validStatuses = ['new', 'read', 'replied', 'closed'];

    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json(
        buildErrorResponse('VALIDATION_ERROR', `status must be one of: ${validStatuses.join(', ')}`)
      );
    }

    const contact = await Contact.findByIdAndUpdate(
      id,
      { $set: { status: newStatus } },
      { new: true, select: '-ipHash -honeypot -__v' }
    ).lean();

    if (!contact) {
      return res.status(404).json(
        buildErrorResponse('NOT_FOUND', 'Contact not found')
      );
    }

    return res.status(200).json({ success: true, contact });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json(
        buildErrorResponse('VALIDATION_ERROR', 'Invalid contact ID format')
      );
    }
    console.error('PATCH /api/admin/contacts/:id/status error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to update contact status')
    );
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/raw-events?toolId=loan-emi-calculator&limit=50
// View recent raw analytics events (for debugging).
// ─────────────────────────────────────────────────────────────────────────────
router.get('/raw-events', async (req, res) => {
  try {
    const limit  = parseIntParam(req.query.limit, 50, 1, 200);
    const filter = {};

    if (req.query.toolId) {
      filter.toolId = req.query.toolId.toLowerCase().trim();
    }
    if (req.query.eventType) {
      filter.eventType = req.query.eventType;
    }

    const events = await Analytics.find(filter, { ipHash: 0, userAgent: 0, __v: 0 })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      count:   events.length,
      events,
    });
  } catch (err) {
    console.error('GET /api/admin/raw-events error:', err);
    return res.status(500).json(
      buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch raw events')
    );
  }
});

module.exports = router;
