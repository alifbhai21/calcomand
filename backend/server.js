'use strict';

/**
 * FinCalc Pro — Backend API Server
 *
 * Entry point:
 *   1. Loads .env
 *   2. Validates required environment variables
 *   3. Connects to MongoDB Atlas
 *   4. Applies all middleware (security, CORS, rate limiting, logging)
 *   5. Mounts all routes
 *   6. Starts HTTP server
 *   7. Handles graceful shutdown on SIGINT / SIGTERM
 */

require('dotenv').config();

const dns = require('dns');
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');
const cookieParser = require('cookie-parser');
const xss      = require('xss-clean');

const { connectDB, disconnectDB } = require('./config/db');
const { initRedis }               = require('./config/redis');
const corsOptions                 = require('./config/cors');
const { globalLimiter }           = require('./middleware/rateLimit');
const { initScheduler }           = require('./cron/scheduler');

const app = express();

// ─────────────────────────────────────────────────────────────────────────────
// 0. Validate required environment variables on startup
// ─────────────────────────────────────────────────────────────────────────────
const REQUIRED_ENV = ['MONGODB_URI', 'ADMIN_SECRET'];
const missingVars  = REQUIRED_ENV.filter((key) => !process.env[key]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingVars.forEach((v) => console.error(`   - ${v}`));
  console.error('\n👉 Copy .env.example to .env and fill in all values.\n');
  process.exit(1);
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Security headers (helmet)
//    Applies a comprehensive set of HTTP security headers.
//    CSP is configured to allow AdSense and Chart.js from CDN.
// ─────────────────────────────────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc:  ["'self'", 'https://cdn.jsdelivr.net', 'https://pagead2.googlesyndication.com'],
        styleSrc:   ["'self'", "'unsafe-inline'"],
        imgSrc:     ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        fontSrc:    ["'self'"],
        objectSrc:  ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false, // Required for AdSense iframes
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// 2. CORS — explicit origin allowlist
// ─────────────────────────────────────────────────────────────────────────────
app.use(cors(corsOptions));

// Handle preflight OPTIONS requests for all routes
app.options('*', cors(corsOptions));

// cookie-parser and xss sanitization
app.use(cookieParser());
app.use(xss());

// ─────────────────────────────────────────────────────────────────────────────
// 3. HTTP request logging (development only)
// ─────────────────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  // In production, log only errors (status >= 400) in a minimal format
  app.use(
    morgan('combined', {
      skip: (req, res) => res.statusCode < 400,
    })
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Body parsing — limit to 10kb to prevent large payload DoS
// ─────────────────────────────────────────────────────────────────────────────
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// ─────────────────────────────────────────────────────────────────────────────
// 5. Trust proxy — required for Railway, Render, Vercel to get real client IP
//    Sets trust to 1 hop (the load balancer/proxy in front of the app)
// ─────────────────────────────────────────────────────────────────────────────
app.set('trust proxy', 1);

// ─────────────────────────────────────────────────────────────────────────────
// 6. Global rate limiting — 100 req / 15 min per IP across all /api/ routes
// ─────────────────────────────────────────────────────────────────────────────
app.use('/api/', globalLimiter);

// ─────────────────────────────────────────────────────────────────────────────
// 7. API Routes
// ─────────────────────────────────────────────────────────────────────────────
// sitemap.xml redirect
app.get('/sitemap.xml', (req, res) => res.redirect('/api/sitemap/generate'));

app.use('/api/auth',         require('./routes/auth'));
app.use('/api/user',         require('./routes/user'));
app.use('/api/history',      require('./routes/history'));
app.use('/api/calculations', require('./routes/calculations'));
app.use('/api/favorites',    require('./routes/favorites'));
app.use('/api/payment',      require('./routes/payment'));
app.use('/api/subscription', require('./routes/subscription'));
app.use('/api/email',        require('./routes/email'));
app.use('/api/export',       require('./routes/export'));
app.use('/api/search',       require('./routes/search'));
app.use('/api',              require('./routes/proxy')); // maps /api/currency & /api/inflation

app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/tools',     require('./routes/tools'));
app.use('/api/leads',     require('./routes/leads'));
app.use('/api/contact',   require('./routes/contact'));
app.use('/api/settings',  require('./routes/settings'));
app.use('/api/sitemap',   require('./routes/sitemap'));
app.use('/api/admin',     require('./routes/admin'));
app.use('/api/admin',     require('./routes/admin-api'));

// ─────────────────────────────────────────────────────────────────────────────
// 8. Health Check endpoints — NO auth, NO rate limiting
//    Used by Railway/Render for container health monitoring.
// ─────────────────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status:    'ok',
    timestamp: new Date().toISOString(),
    uptime:    Math.floor(process.uptime()),
    env:       process.env.NODE_ENV || 'development',
  });
});

app.get('/ready', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  const status  = dbReady ? 200 : 503;
  res.status(status).json({
    status:  dbReady ? 'ready' : 'not ready',
    db:      dbReady ? 'connected' : 'disconnected',
    dbState: mongoose.connection.readyState,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9. Root route — API documentation hint
// ─────────────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    name:    'FinCalc Pro API',
    version: '1.0.0',
    status:  'running',
    docs:    'See README.md for full API documentation',
    endpoints: {
      health:    'GET /health',
      ready:     'GET /ready',
      analytics: 'POST /api/analytics/event',
      tools:     'GET /api/tools',
      leads:     'POST /api/leads/subscribe',
      contact:   'POST /api/contact',
      sitemap:   'GET /api/sitemap/generate',
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 10. 404 Handler — catch all unmatched routes
// ─────────────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code:    'NOT_FOUND',
      message: `Route '${req.method} ${req.path}' does not exist`,
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 11. Global error handler — catches any unhandled errors from route handlers
// ─────────────────────────────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  // CORS error from our config
  if (err.message && err.message.startsWith('CORS:')) {
    return res.status(403).json({
      success: false,
      error: {
        code:    'CORS_ERROR',
        message: err.message,
      },
    });
  }

  // JSON parse error (malformed request body)
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: {
        code:    'INVALID_REQUEST',
        message: 'Invalid JSON in request body',
      },
    });
  }

  // Payload too large
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: {
        code:    'INVALID_REQUEST',
        message: 'Request body too large. Maximum size is 10KB.',
      },
    });
  }

  // Default internal error — don't leak stack traces in production
  const isDev = process.env.NODE_ENV !== 'production';
  console.error('Unhandled error:', err);

  res.status(err.status || 500).json({
    success: false,
    error: {
      code:    'INTERNAL_ERROR',
      message: isDev ? err.message : 'An internal server error occurred',
      ...(isDev && { stack: err.stack }),
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 12. Start server
// ─────────────────────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '5000', 10);

let server;

async function startServer() {
  let dbConnected = false;

  try {
    // Phase 1 — Database
    console.log('');
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║      FinCalc Pro — API Server Starting...    ║');
    console.log('╠══════════════════════════════════════════════╣');
    await connectDB();
    dbConnected = true;
  } catch (dbErr) {
    const isDev = process.env.NODE_ENV !== 'production';
    if (isDev) {
      console.error(`  ║  ❌ DB:       MongoDB failed — ${dbErr.message}`);
      console.log('  ║     ⚠️  Continuing in DEV mode (database features unavailable)');
    } else {
      console.error('  ║  ❌ DB:       MongoDB connection failed');
      console.error('  ║     ', dbErr.message);
      console.error('  ║     Stopping server — database is required in production.');
      process.exit(1);
    }
  }

  // Phase 2 — Redis (optional, never blocks startup)
  await initRedis();

  // Phase 3 — Background scheduler (wrapped so failures don't block)
  try {
    initScheduler();
    console.log('  ║  ⏰ Scheduler: initialized');
  } catch (schedErr) {
    console.error('  ║  ⚠️  Scheduler init failed:', schedErr.message);
  }

  // Phase 4 — HTTP server
  server = app.listen(PORT, () => {
    console.log('╠══════════════════════════════════════════════╣');
    console.log(`║  🚀 Server:   http://localhost:${PORT}           ║`);
    console.log(`║  🌍 Env:      ${(process.env.NODE_ENV || 'development').padEnd(30)}║`);
    console.log(`║  📦 DB:       ${dbConnected ? 'MongoDB connected'.padEnd(35) : 'NOT connected (dev mode)'.padEnd(35)}║`);
    console.log('╠══════════════════════════════════════════════╣');
    console.log('║  Endpoints:                                  ║');
    console.log(`║   GET  /health                               ║`);
    console.log(`║   GET  /ready                                ║`);
    console.log(`║   POST /api/analytics/event                  ║`);
    console.log(`║   GET  /api/tools                            ║`);
    console.log(`║   POST /api/leads/subscribe                  ║`);
    console.log(`║   POST /api/contact                          ║`);
    console.log(`║   GET  /api/sitemap/generate                 ║`);
    console.log(`║   GET  /api/admin/dashboard  (admin)         ║`);
    console.log('╚══════════════════════════════════════════════╝');
    console.log('  ✅ API ready — FinCalc Pro is fully operational');
    console.log('');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Try a different PORT in .env`);
    } else {
      console.error('❌ Server error:', err);
    }
    process.exit(1);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 13. Graceful Shutdown
//     Closes the HTTP server and MongoDB connection cleanly on SIGINT/SIGTERM.
//     This ensures in-flight requests complete and DB writes are not truncated.
// ─────────────────────────────────────────────────────────────────────────────
async function shutdown(signal) {
  console.log(`\n⚡ Received ${signal}. Shutting down gracefully...`);

  if (server) {
    server.close(async () => {
      console.log('✅ HTTP server closed');
      try {
        await disconnectDB();
        console.log('✅ MongoDB disconnected');
        console.log('👋 Goodbye!\n');
        process.exit(0);
      } catch (err) {
        console.error('❌ Error during DB disconnect:', err.message);
        process.exit(1);
      }
    });

    // Force shutdown after 10 seconds if server hasn't closed
    setTimeout(() => {
      console.error('⚠️  Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
}

process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// Handle unhandled promise rejections — log and exit
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Promise Rejection:', reason);
  console.error('   Promise:', promise);
  shutdown('unhandledRejection');
});

// Handle uncaught exceptions — log and exit
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  console.error(err.stack);
  shutdown('uncaughtException');
});

// Start
startServer();
