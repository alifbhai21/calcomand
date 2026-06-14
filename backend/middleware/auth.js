'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Timing-safe admin comparison for x-admin-secret header
function requireAdminHeader(req, res, next) {
  const adminSecret = process.env.ADMIN_SECRET;

  if (!adminSecret) {
    console.error('❌ ADMIN_SECRET environment variable is not set');
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Server configuration error' }
    });
  }

  const providedSecret = req.headers['x-admin-secret'];

  if (!providedSecret) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Admin authentication required. Provide x-admin-secret header.' }
    });
  }

  try {
    const adminBuf = Buffer.from(adminSecret);
    const providedBuf = Buffer.from(providedSecret);

    if (adminBuf.length !== providedBuf.length) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Invalid admin secret' }
      });
    }

    const isValid = crypto.timingSafeEqual(adminBuf, providedBuf);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Invalid admin secret' }
      });
    }

    next();
  } catch {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Invalid admin secret' }
    });
  }
}

// Authenticates standard user requests via JWT cookies or Authorization header
async function requireUser(req, res, next) {
  try {
    let token = req.cookies?.accessToken;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required. Please login.' }
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_jwt_secret');
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'User session no longer valid.' }
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Invalid or expired authentication token.' }
    });
  }
}

// Validates user role requirements
function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' }
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not have permission to access this resource.' }
      });
    }

    next();
  };
}

// Admin checking: accepts either x-admin-secret header OR JWT user with admin role
async function requireAdmin(req, res, next) {
  if (req.headers['x-admin-secret']) {
    return requireAdminHeader(req, res, next);
  }

  // Fall back to JWT user check
  try {
    let token = req.cookies?.accessToken;
    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Admin authentication required.' }
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_jwt_secret');
    const user = await User.findById(decoded.id).select('-password');

    if (user && (user.role === 'admin' || user.role === 'super admin')) {
      req.user = user;
      return next();
    }

    return res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Admin access required.' }
    });
  } catch {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Invalid admin credentials.' }
    });
  }
}

module.exports = {
  requireAdminHeader,
  requireUser,
  requireRole,
  requireAdmin
};
