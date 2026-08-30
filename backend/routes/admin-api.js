'use strict';

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const User = require('../models/User');
const CalculationHistory = require('../models/CalculationHistory');
const SavedCalculation = require('../models/SavedCalculation');
const Favorite = require('../models/Favorite');
const Notification = require('../models/Notification');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const Analytics = require('../models/Analytics');
const Tool = require('../models/Tool');
const ToolStats = require('../models/ToolStats');
const Lead = require('../models/Lead');
const Contact = require('../models/Contact');

const { requireAdmin } = require('../middleware/auth');
const { parseIntParam } = require('../middleware/validate');

router.use(requireAdmin);

// ═══════════════════════════════════════════════════════════════════
// DASHBOARD STATS
// ═══════════════════════════════════════════════════════════════════
router.get('/stats', async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart.getTime() - 86400000);
    const yesterdayEnd = new Date(todayStart.getTime() - 1);
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const firstUser = await User.findOne().sort({ createdAt: 1 }).lean();
    const daysSinceFirst = firstUser ? Math.max(1, Math.floor((now.getTime() - new Date(firstUser.createdAt).getTime()) / 86400000)) : 1;

    const [
      totalUsers,
      totalCalculations,
      totalSaved,
      totalFavorites,
      totalHistory,
      totalNotifications,
      totalSubscriptions,
      totalPayments,
      totalLeads,
      totalContacts,
      totalAnalytics,
      usersToday,
      usersThisMonth,
      calcsToday,
      calcsThisMonth,
      calcsYesterday,
      calcsLast7Days,
      premiumUsers,
      activeSubscriptions,
      failedLogins,
      topCalc,
      leastCalc,
      mostActiveUser,
      prevMonthCalcs,
      favCategories,
    ] = await Promise.all([
      User.countDocuments(),
      CalculationHistory.countDocuments(),
      SavedCalculation.countDocuments(),
      Favorite.countDocuments(),
      CalculationHistory.countDocuments(),
      Notification.countDocuments(),
      Subscription.countDocuments(),
      Payment.countDocuments(),
      Lead.countDocuments(),
      Contact.countDocuments(),
      Analytics.countDocuments(),
      User.countDocuments({ lastLogin: { $gte: todayStart } }),
      User.countDocuments({ lastLogin: { $gte: monthStart } }),
      CalculationHistory.countDocuments({ timestamp: { $gte: todayStart } }),
      CalculationHistory.countDocuments({ timestamp: { $gte: monthStart } }),
      CalculationHistory.countDocuments({ timestamp: { $gte: yesterdayStart, $lte: yesterdayEnd } }),
      CalculationHistory.countDocuments({ timestamp: { $gte: weekAgo } }),
      User.countDocuments({ role: { $in: ['premium', 'admin', 'super admin'] } }),
      Subscription.countDocuments({ status: 'active' }),
      0,
      CalculationHistory.aggregate([
        { $group: { _id: '$toolName', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      CalculationHistory.aggregate([
        { $group: { _id: '$toolName', count: { $sum: 1 } } },
        { $sort: { count: 1 } },
        { $limit: 1 },
      ]),
      CalculationHistory.aggregate([
        { $group: { _id: '$userId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      CalculationHistory.countDocuments({ timestamp: { $gte: prevMonthStart, $lte: prevMonthEnd } }),
      CalculationHistory.aggregate([
        { $group: { _id: '$toolName', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];

    return res.json({
      success: true,
      data: {
        totalUsers,
        activeUsersToday: usersToday,
        activeUsersThisMonth: usersThisMonth,
        premiumUsers,
        freeUsers: totalUsers - premiumUsers,
        newRegistrationsToday: await User.countDocuments({ createdAt: { $gte: todayStart } }),
        totalCalculations,
        calculationsToday: calcsToday,
        calculationsThisMonth: calcsThisMonth,
        calculationsYesterday: calcsYesterday,
        calculationsLast7Days: calcsLast7Days,
        averageCalculationsPerDay: Math.round(totalCalculations / daysSinceFirst),
        totalSavedCalculations: totalSaved,
        totalFavorites,
        totalHistoryRecords: totalHistory,
        totalLogins: totalUsers,
        failedLogins,
        mostUsedCalculator: topCalc[0]?._id || null,
        mostUsedCalculatorCount: topCalc[0]?.count || 0,
        leastUsedCalculator: leastCalc[0]?._id || null,
        leastUsedCalculatorCount: leastCalc[0]?.count || 0,
        fastestGrowingCalculator: null,
        mostActiveUser: mostActiveUser[0]?._id || null,
        mostActiveUserCount: mostActiveUser[0]?.count || 0,
        previousMonthCalculations: prevMonthCalcs,
        favoriteToolCategories: favCategories,
        serverStatus: 'operational',
        apiStatus: 'operational',
        dbStatus: dbState[mongoose.connection.readyState] || 'unknown',
        dbName: mongoose.connection.name || 'unknown',
        dbHost: mongoose.connection.host || 'unknown',
      },
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// USER MANAGEMENT
// ═══════════════════════════════════════════════════════════════════
router.get('/users', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const role = req.query.role || '';

    const filter = {};
    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) filter.role = role;

    const [users, total] = await Promise.all([
      User.find(filter, { password: 0, refreshToken: 0, otp: 0 })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const userIds = users.map(u => u._id);
    const [calcCounts, favCounts] = await Promise.all([
      CalculationHistory.aggregate([
        { $match: { userId: { $in: userIds } } },
        { $group: { _id: '$userId', count: { $sum: 1 } } },
      ]),
      Favorite.aggregate([
        { $match: { userId: { $in: userIds } } },
        { $group: { _id: '$userId', count: { $sum: 1 } } },
      ]),
    ]);

    const calcMap = Object.fromEntries(calcCounts.map(c => [String(c._id), c.count]));
    const favMap = Object.fromEntries(favCounts.map(f => [String(f._id), f.count]));

    const enriched = users.map(u => ({
      ...u,
      totalCalculations: calcMap[String(u._id)] || 0,
      favorites: favMap[String(u._id)] || 0,
    }));

    return res.json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      users: enriched,
    });
  } catch (err) {
    console.error('Admin users error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch users' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id, { password: 0, refreshToken: 0, otp: 0 }).lean();
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const [calcCount, favCount, savedCount, historyCount] = await Promise.all([
      CalculationHistory.countDocuments({ userId: user._id }),
      Favorite.countDocuments({ userId: user._id }),
      SavedCalculation.countDocuments({ userId: user._id }),
      CalculationHistory.countDocuments({ userId: user._id }),
    ]);

    return res.json({
      success: true,
      user: { ...user, totalCalculations: calcCount, favorites: favCount, savedCalculations: savedCount, historyCount },
    });
  } catch (err) {
    console.error('Admin user detail error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch user' });
  }
});

router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'premium', 'admin', 'super admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, select: { password: 0, refreshToken: 0, otp: 0 } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    return res.json({ success: true, user });
  } catch (err) {
    console.error('Admin user role error:', err);
    res.status(500).json({ success: false, error: 'Failed to update role' });
  }
});

router.patch('/users/:id/status', async (req, res) => {
  try {
    const { isVerified } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified }, { new: true, select: { password: 0, refreshToken: 0, otp: 0 } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    return res.json({ success: true, user });
  } catch (err) {
    console.error('Admin user status error:', err);
    res.status(500).json({ success: false, error: 'Failed to update status' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    await Promise.all([
      CalculationHistory.deleteMany({ userId: req.params.id }),
      Favorite.deleteMany({ userId: req.params.id }),
      SavedCalculation.deleteMany({ userId: req.params.id }),
      Notification.deleteMany({ userId: req.params.id }),
    ]);
    return res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    console.error('Admin user delete error:', err);
    res.status(500).json({ success: false, error: 'Failed to delete user' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// HISTORY
// ═══════════════════════════════════════════════════════════════════
router.get('/history', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    const filter = {};
    if (search) {
      filter.$or = [
        { toolName: { $regex: search, $options: 'i' } },
      ];
    }

    const [records, total] = await Promise.all([
      CalculationHistory.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'firstName lastName email')
        .lean(),
      CalculationHistory.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      records,
    });
  } catch (err) {
    console.error('Admin history error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch history' });
  }
});

router.delete('/history/:id', async (req, res) => {
  try {
    await CalculationHistory.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'History record deleted' });
  } catch (err) {
    console.error('Admin history delete error:', err);
    res.status(500).json({ success: false, error: 'Failed to delete record' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// SAVED CALCULATIONS
// ═══════════════════════════════════════════════════════════════════
router.get('/saved', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      SavedCalculation.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'firstName lastName email')
        .lean(),
      SavedCalculation.countDocuments(),
    ]);

    return res.json({ success: true, total, page, limit, pages: Math.ceil(total / limit), records });
  } catch (err) {
    console.error('Admin saved error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch saved calculations' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// FAVORITES
// ═══════════════════════════════════════════════════════════════════
router.get('/favorites', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      Favorite.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'firstName lastName email')
        .lean(),
      Favorite.countDocuments(),
    ]);

    return res.json({ success: true, total, page, limit, pages: Math.ceil(total / limit), records });
  } catch (err) {
    console.error('Admin favorites error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch favorites' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// ANALYTICS
// ═══════════════════════════════════════════════════════════════════
router.get('/analytics', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    const filter = {};
    if (search) {
      filter.$or = [
        { toolId: { $regex: search, $options: 'i' } },
        { eventType: { $regex: search, $options: 'i' } },
      ];
    }

    const [events, total] = await Promise.all([
      Analytics.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Analytics.countDocuments(filter),
    ]);

    return res.json({ success: true, total, page, limit, pages: Math.ceil(total / limit), events });
  } catch (err) {
    console.error('Admin analytics error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics' });
  }
});

router.get('/analytics/summary', async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    const monthAgo = new Date(now.getTime() - 30 * 86400000);

    const [totalEvents, todayEvents, weekEvents, monthEvents, byTool, byType] = await Promise.all([
      Analytics.countDocuments(),
      Analytics.countDocuments({ timestamp: { $gte: todayStart } }),
      Analytics.countDocuments({ timestamp: { $gte: weekAgo } }),
      Analytics.countDocuments({ timestamp: { $gte: monthAgo } }),
      Analytics.aggregate([
        { $group: { _id: '$toolId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Analytics.aggregate([
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.json({
      success: true,
      data: { totalEvents, todayEvents, weekEvents, monthEvents, byTool, byType },
    });
  } catch (err) {
    console.error('Admin analytics summary error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics summary' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════
router.get('/notifications', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;

    const [records, total, unreadCount] = await Promise.all([
      Notification.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'firstName lastName email')
        .lean(),
      Notification.countDocuments(),
      Notification.countDocuments({ isRead: false }),
    ]);

    return res.json({ success: true, total, unreadCount, page, limit, pages: Math.ceil(total / limit), records });
  } catch (err) {
    console.error('Admin notifications error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// SUBSCRIPTIONS
// ═══════════════════════════════════════════════════════════════════
router.get('/subscriptions', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      Subscription.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'firstName lastName email')
        .lean(),
      Subscription.countDocuments(),
    ]);

    return res.json({ success: true, total, page, limit, pages: Math.ceil(total / limit), records });
  } catch (err) {
    console.error('Admin subscriptions error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch subscriptions' });
  }
});

router.get('/payments', async (req, res) => {
  try {
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      Payment.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'firstName lastName email')
        .lean(),
      Payment.countDocuments(),
    ]);

    return res.json({ success: true, total, page, limit, pages: Math.ceil(total / limit), records });
  } catch (err) {
    console.error('Admin payments error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch payments' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// DATABASE EXPLORER — dynamically discovers all collections
// ═══════════════════════════════════════════════════════════════════
router.get('/collections', async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const collectionNames = await db.listCollections().then(cols => cols.map(c => c.name));

    const stats = await Promise.all(
      collectionNames.map(async (name) => {
        const count = await db.collection(name).countDocuments();
        const indexes = await db.collection(name).indexes();
        return { name, documentCount: count, indexCount: indexes.length, indexes: indexes.map(i => i.name) };
      })
    );

    return res.json({ success: true, collections: stats });
  } catch (err) {
    console.error('Admin collections error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch collections' });
  }
});

router.get('/collections/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const page = parseIntParam(req.query.page, 1, 1, 10000);
    const limit = parseIntParam(req.query.limit, 20, 1, 100);
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    const db = mongoose.connection.db;
    const collection = db.collection(name);

    const filter = {};
    if (search) {
      const regex = { $regex: search, $options: 'i' };
      filter.$or = [
        { name: regex },
        { email: regex },
        { toolId: regex },
        { calculatorType: regex },
        { toolName: regex },
        { title: regex },
        { type: regex },
        { subject: regex },
        { message: regex },
        { status: regex },
      ];
    }

    const [documents, total, indexes] = await Promise.all([
      collection.find(filter).sort({ _id: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
      collection.indexes(),
    ]);

    return res.json({
      success: true,
      name,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      documents,
      indexes: indexes.map(i => ({ name: i.name, key: i.key, unique: !!i.unique })),
    });
  } catch (err) {
    console.error('Admin collection detail error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch collection' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// GLOBAL SEARCH
// ═══════════════════════════════════════════════════════════════════
router.get('/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    if (!q) return res.json({ success: true, results: {} });

    const regex = { $regex: q, $options: 'i' };

    const [users, history, favorites, notifications, contacts, leads] = await Promise.all([
      User.find({ $or: [{ email: regex }, { firstName: regex }, { lastName: regex }] }, { password: 0, refreshToken: 0, otp: 0 }).limit(10).lean(),
      CalculationHistory.find({ $or: [{ calculatorType: regex }, { toolName: regex }] }).limit(10).populate('userId', 'email').lean(),
      Favorite.find({ toolId: regex }).limit(10).populate('userId', 'email').lean(),
      Notification.find({ $or: [{ title: regex }, { message: regex }] }).limit(10).lean(),
      Contact.find({ $or: [{ name: regex }, { email: regex }, { subject: regex }] }).limit(10).lean(),
      Lead.find({ email: regex }).limit(10).lean(),
    ]);

    return res.json({
      success: true,
      results: { users, history, favorites, notifications, contacts, leads },
    });
  } catch (err) {
    console.error('Admin search error:', err);
    res.status(500).json({ success: false, error: 'Failed to search' });
  }
});

// ═══════════════════════════════════════════════════════════════════
// CHARTS DATA
// ═══════════════════════════════════════════════════════════════════
router.get('/charts/user-growth', async (req, res) => {
  try {
    const days = parseIntParam(req.query.days, 30, 7, 365);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const data = await User.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    return res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch chart data' });
  }
});

router.get('/charts/calculations', async (req, res) => {
  try {
    const days = parseIntParam(req.query.days, 30, 7, 365);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const data = await CalculationHistory.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    return res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch chart data' });
  }
});

router.get('/charts/calculator-popularity', async (req, res) => {
  try {
    const data = await CalculationHistory.aggregate([
      { $group: { _id: '$toolName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]);
    return res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch chart data' });
  }
});

module.exports = router;
