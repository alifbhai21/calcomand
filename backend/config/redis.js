'use strict';

const redis = require('redis');

let redisClient = null;
let redisEnabled = false;

/**
 * Initialize Redis connection.
 * If REDIS_URL is not set or empty, uses in-memory fallback.
 * Call this during server startup and await it — never fire-and-forget.
 */
async function initRedis() {
  const url = process.env.REDIS_URL;

  if (!url) {
    console.log('  ║  📀 Redis:    disabled (no REDIS_URL — using in-memory cache)');
    redisEnabled = false;
    return;
  }

  redisClient = redis.createClient({ url });

  redisClient.on('error', (err) => {
    console.error('  ║  ⚠️  Redis client error (continuing with in-memory):', err.message);
  });

  try {
    await redisClient.connect();
    console.log('  ║  📀 Redis:    connected');
    redisEnabled = true;
  } catch (err) {
    console.error(`  ║  ❌ Redis:    failed to connect — ${err.message}`);
    console.log('  ║     Caching will use in-memory fallbacks.');
    redisClient = null;
    redisEnabled = false;
  }
}

function getRedisClient() {
  return redisClient;
}

function isRedisEnabled() {
  return redisEnabled;
}

module.exports = {
  initRedis,
  getRedisClient,
  isRedisEnabled
};
