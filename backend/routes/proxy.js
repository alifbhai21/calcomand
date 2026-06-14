'use strict';

const express = require('express');
const router = express.Router();
const { getRedisClient } = require('../config/redis');

const localCache = new Map();
const localCacheExpiry = new Map();

async function getCache(key) {
  const redisClient = getRedisClient();
  if (redisClient) {
    try {
      return await redisClient.get(key);
    } catch (err) {
      console.warn('Redis read failed, using in-memory cache:', err.message);
    }
  }
  const expiry = localCacheExpiry.get(key);
  if (expiry && expiry > Date.now()) {
    return localCache.get(key);
  }
  return null;
}

async function setCache(key, value, ttlSeconds) {
  const redisClient = getRedisClient();
  if (redisClient) {
    try {
      await redisClient.set(key, value, { EX: ttlSeconds });
      return;
    } catch (err) {
      console.warn('Redis write failed, using in-memory cache:', err.message);
    }
  }
  localCache.set(key, value);
  localCacheExpiry.set(key, Date.now() + ttlSeconds * 1000);
}

// GET /api/currency
router.get('/currency', async (req, res) => {
  try {
    const from = (req.query.from || 'USD').toUpperCase();
    const cacheKey = `currency_rate_${from}`;

    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return res.status(200).json({
        success: true,
        cached: true,
        data: JSON.parse(cachedData)
      });
    }

    // Call external Frankfurter API
    const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${from}`);
    if (!response.ok) {
      throw new Error(`Frankfurter API returned status ${response.status}`);
    }

    const data = await response.json();
    await setCache(cacheKey, JSON.stringify(data), 86400); // Cache for 24 hours

    return res.status(200).json({
      success: true,
      cached: false,
      data
    });
  } catch (err) {
    console.error('Currency proxy error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch currency rates.' }
    });
  }
});

// GET /api/inflation
router.get('/inflation', async (req, res) => {
  try {
    const country = req.query.country || 'USA';
    const cacheKey = `inflation_rate_${country}`;

    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return res.status(200).json({
        success: true,
        cached: true,
        data: JSON.parse(cachedData)
      });
    }

    // Call World Bank API for inflation rates (FP.CPI.TOTL.ZG is Inflation, consumer prices (annual %))
    const response = await fetch(`https://api.worldbank.org/v2/country/${country}/indicator/FP.CPI.TOTL.ZG?format=json&per_page=50`);
    if (!response.ok) {
      throw new Error(`World Bank API returned status ${response.status}`);
    }

    const rawData = await response.json();
    // World Bank returns array: [metadata, dataArray]
    if (!rawData || rawData.length < 2) {
      throw new Error('Invalid World Bank API response structure.');
    }

    const data = rawData[1];
    await setCache(cacheKey, JSON.stringify(data), 2592000); // Cache for 30 days

    return res.status(200).json({
      success: true,
      cached: false,
      data
    });
  } catch (err) {
    console.error('Inflation proxy error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch inflation metrics.' }
    });
  }
});

module.exports = router;
