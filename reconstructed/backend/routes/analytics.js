'use strict';

const express  = require('express');
const router   = express.Router();

const Analytics = require('../models/Analytics');
const ToolStats = require('../models/ToolStats');

const { requireAdmin }          = require('../middleware/auth');
const { analyticsLimiter }      = require('../middleware/rateLimit');
const { validateAnalyticsEvent, sanitizeString, parseIntParam } = require('../middleware/validate');
const { hashIP, getTodayDateString, detectDeviceType, detectTrafficSource, getClientIP } = require('../utils/helpers');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/analytics/event
// Log a page view, calculation run, share, PDF download, or email submit event.
// Always responds 200 — never blocks the user (fire-and-forget pattern).
// ─────────────────────────────────────────────────────────────────────────────
router.post('/event', analyticsLimiter, async (req, res) => {
  // Always acknowledge immediately — never let analytics block the user
  res.status(200).json({ success: true });

  // Run async logic after response is sent
  try {
    const body = req.body || {};

    // ── Validate ────────────────────────────────────────────────────────
    const { valid, errors } = validateAnalyticsEvent(body);
    if (!valid) {
      // Log validation failure but do NOT send another response
      console.debug('Analytics event validation failed:', errors);
      return;
    }

    const toolId    = body.toolId.trim().toLowerCase();
    const eventType = body.eventType;

    // ── Enrich event data ────────────────────────────────────────────────
    const rawIP     = getClientIP(req);
    const ipHash    = hashIP(rawIP);
    const userAgent = req.headers['user-agent'] || '';
    const deviceType = detectDeviceType(userAgent);
    const trafficSource = detectTrafficSource(
      sanitizeString(body.referrer, 500),
      sanitizeString(body.utmSource, 100)
    );
    const today = getTodayDateString();

    // ── Sanitize all string fields ───────────────────────────────────────
    const analyticsDoc = {
      eventType,
      toolId,
      sessionId:   sanitizeString(body.sessionId, 64),
      referrer:    sanitizeString(body.referrer, 500),
      utmSource:   sanitizeString(body.utmSource, 100),
      utmMedium:   sanitizeString(body.utmMedium, 100),
      utmCampaign: sanitizeString(body.utmCampaign, 100),
      userAgent:   userAgent.slice(0, 500),
      ipHash,
      deviceType,
      pageUrl:   sanitizeString(body.pageUrl, 500),
      pageTitle: sanitizeString(body.pageTitle, 200),
      timestamp: new Date(),
    };

    // Attach calculation data only for calculation_run events
    if (eventType === 'calculation_run' && body.calculationData) {
      analyticsDoc.calculationData = {
        inputSummary:  body.calculationData.inputSummary  || {},
        outputSummary: body.calculationData.outputSummary || {},
      };
    }

    // ── Save raw analytics event ──────────────────────────────────────────
    await Analytics.create(analyticsDoc);

    // ── Build $inc update for daily tool_stats ────────────────────────────
    const statsInc = {};

    // Map eventType → counter field
    if (eventType === 'page_view')        statsInc.pageViews      = 1;
    if (eventType === 'calculation_run')  statsInc.calculations   = 1;
    if (eventType === 'share_click')      statsInc.shares         = 1;
    if (eventType === 'download_pdf')     statsInc.pdfDownloads   = 1;
    if (eventType === 'email_submit')     statsInc.uniqueSessions = 1;

    // Device breakdown
    if (deviceType === 'mobile')  statsInc.mobileViews  = 1;
    if (deviceType === 'desktop') statsInc.desktopViews = 1;
    if (deviceType === 'tablet')  statsInc.tabletViews  = 1;

    // Traffic source
    statsInc[trafficSource] = 1;

    // ── Upsert daily stats record ─────────────────────────────────────────
    await ToolStats.findOneAndUpdate(
      { toolId, date: today },
      {
        $inc: statsInc,
        $set: { updatedAt: new Date() },
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    // Log the error but the response was already sent — no double-response
    console.error('Analytics event processing error:', err.message);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/analytics/summary?days=30
// Site-wide aggregated stats for the last N days.
// ADMIN ONLY — requires x-admin-secret header.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/summary', requireAdmin, async (req, res) => {
  try {
    const days = parseIntParam(req.query.days, 30, 1, 365);

    // Calculate the start date
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().slice(0, 10);

    // Aggregate across all tools for the date range
    const [summary] = await ToolStats.aggregate([
      { $match: { date: { $gte: startDateStr } } },
      {
        $group: {
          _id:             null,
          totalPageViews:   { $sum: '$pageViews' },
          totalCalculations: { $sum: '$calculations' },
          totalShares:      { $sum: '$shares' },
          totalPdfDownloads: { $sum: '$pdfDownloads' },
          totalMobileViews:  { $sum: '$mobileViews' },
          totalDesktopViews: { $sum: '$desktopViews' },
          totalTabletViews:  { $sum: '$tabletViews' },
          totalOrganic:      { $sum: '$organicTraffic' },
          totalSocial:       { $sum: '$socialTraffic' },
          totalDirect:       { $sum: '$directTraffic' },
          totalReferral:     { $sum: '$referralTraffic' },
        },
      },
    ]);

    // Top 10 tools by page views
    const topTools = await ToolStats.aggregate([
      { $match: { date: { $gte: startDateStr } } },
      {
        $group: {
          _id:        '$toolId',
          totalViews: { $sum: '$pageViews' },
          totalCalcs: { $sum: '$calculations' },
          totalShares: { $sum: '$shares' },
        },
      },
      { $sort: { totalViews: -1 } },
      { $limit: 10 },
    ]);

    return res.status(200).json({
      success: true,
      period:  `Last ${days} days`,
      summary: {
        totalPageViews:    summary?.totalPageViews    || 0,
        totalCalculations: summary?.totalCalculations || 0,
        totalShares:       summary?.totalShares       || 0,
        totalPdfDownloads: summary?.totalPdfDownloads || 0,
        deviceBreakdown: {
          mobile:  summary?.totalMobileViews  || 0,
          desktop: summary?.totalDesktopViews || 0,
          tablet:  summary?.totalTabletViews  || 0,
        },
        trafficSources: {
          organic:  summary?.totalOrganic  || 0,
          social:   summary?.totalSocial   || 0,
          direct:   summary?.totalDirect   || 0,
          referral: summary?.totalReferral || 0,
        },
      },
      topTools,
    });
  } catch (err) {
    console.error('GET /analytics/summary error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch analytics summary' },
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/analytics/tool/:toolId?days=30
// Per-tool daily stats time series.
// ADMIN ONLY — requires x-admin-secret header.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/tool/:toolId', requireAdmin, async (req, res) => {
  try {
    const toolId = req.params.toolId.toLowerCase().trim();
    const days   = parseIntParam(req.query.days, 30, 1, 365);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().slice(0, 10);

    // Daily stats for this tool — sorted oldest first for chart rendering
    const dailyStats = await ToolStats.find(
      { toolId, date: { $gte: startDateStr } },
      {
        _id: 0,
        date: 1,
        pageViews: 1,
        calculations: 1,
        mobileViews: 1,
        desktopViews: 1,
        tabletViews: 1,
        organicTraffic: 1,
        socialTraffic: 1,
        directTraffic: 1,
        referralTraffic: 1,
        shares: 1,
        pdfDownloads: 1,
      }
    )
      .sort({ date: 1 })
      .lean();

    // Aggregate totals
    const [totals] = await ToolStats.aggregate([
      { $match: { toolId, date: { $gte: startDateStr } } },
      {
        $group: {
          _id:             null,
          totalPageViews:  { $sum: '$pageViews' },
          totalCalculations: { $sum: '$calculations' },
          mobileViews:     { $sum: '$mobileViews' },
          desktopViews:    { $sum: '$desktopViews' },
          tabletViews:     { $sum: '$tabletViews' },
          organicTraffic:  { $sum: '$organicTraffic' },
          socialTraffic:   { $sum: '$socialTraffic' },
          directTraffic:   { $sum: '$directTraffic' },
          referralTraffic: { $sum: '$referralTraffic' },
          totalShares:     { $sum: '$shares' },
          totalPdfDownloads: { $sum: '$pdfDownloads' },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      toolId,
      period: `Last ${days} days`,
      dailyStats,
      totals: {
        totalPageViews:    totals?.totalPageViews    || 0,
        totalCalculations: totals?.totalCalculations || 0,
        mobileViews:       totals?.mobileViews       || 0,
        desktopViews:      totals?.desktopViews      || 0,
        tabletViews:       totals?.tabletViews       || 0,
        organicTraffic:    totals?.organicTraffic    || 0,
        socialTraffic:     totals?.socialTraffic     || 0,
        directTraffic:     totals?.directTraffic     || 0,
        referralTraffic:   totals?.referralTraffic   || 0,
        totalShares:       totals?.totalShares       || 0,
        totalPdfDownloads: totals?.totalPdfDownloads || 0,
      },
    });
  } catch (err) {
    console.error('GET /analytics/tool/:toolId error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch tool analytics' },
    });
  }
});

module.exports = router;
