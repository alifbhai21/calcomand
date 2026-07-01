
1: 'use strict';
2: 
3: const express = require('express');
4: const router = express.Router();
5: const { getRedisClient } = require('../config/redis');
6: 
7: const localCache = new Map();
8: const localCacheExpiry = new Map();
9: 
10: async function getCache(key) {
11:   const redisClient = getRedisClient();
12:   if (redisClient) {
13:     try {
14:       return await redisClient.get(key);
15:     } catch (err) {
16:       console.warn('Redis read failed, using in-memory cache:', err.message);
17:     }
18:   }
19:   const expiry = localCacheExpiry.get(key);
20:   if (expiry && expiry > Date.now()) {
21:     return localCache.get(key);
22:   }
23:   return null;
24: }
25: 
26: async function setCache(key, value, ttlSeconds) {
27:   const redisClient = getRedisClient();
28:   if (redisClient) {
29:     try {
30:       await redisClient.set(key, value, { EX: ttlSeconds });
31:       return;
32:     } catch (err) {
33:       console.warn('Redis write failed, using in-memory cache:', err.message);
34:     }
35:   }
36:   localCache.set(key, value);
37:   localCacheExpiry.set(key, Date.now() + ttlSeconds * 1000);
38: }
39: 
40: // GET /api/currency
41: router.get('/currency', async (req, res) => {
42:   try {
43:     const from = (req.query.from || 'USD').toUpperCase();
44:     const cacheKey = `currency_rate_${from}`;
45: 
46:     const cachedData = await getCache(cacheKey);
47:     if (cachedData) {
48:       return res.status(200).json({
49:         success: true,
50:         cached: true,
51:         data: JSON.parse(cachedData)
52:       });
53:     }
54: 
55:     // Call external Frankfurter API
56:     const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${from}`);
57:     if (!response.ok) {
58:       throw new Error(`Frankfurter API returned status ${response.status}`);
59:     }
60: 
61:     const data = await response.json();
62:     await setCache(cacheKey, JSON.stringify(data), 86400); // Cache for 24 hours
63: 
64:     return res.status(200).json({
65:       success: true,
66:       cached: false,
67:       data
68:     });
69:   } catch (err) {
70:     console.error('Currency proxy error:', err);
71:     return res.status(500).json({
72:       success: false,
73:       error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch currency rates.' }
74:     });
75:   }
76: });
77: 
78: // GET /api/inflation
79: router.get('/inflation', async (req, res) => {
80:   try {
81:     const country = req.query.country || 'USA';
82:     const cacheKey = `inflation_rate_${country}`;
83: 
84:     const cachedData = await getCache(cacheKey);
85:     if (cachedData) {
86:       return res.status(200).json({
87:         success: true,
88:         cached: true,
89:         data: JSON.parse(cachedData)
90:       });
91:     }
92: 
93:     // Call World Bank API for inflation rates (FP.CPI.TOTL.ZG is Inflation, consumer prices (annual %))
94:     const response = await fetch(`https://api.worldbank.org/v2/country/${country}/indicator/FP.CPI.TOTL.ZG?format=json&per_page=50`);
95:     if (!response.ok) {
96:       throw new Error(`World Bank API returned status ${response.status}`);
97:     }
98: 
99:     const rawData = await response.json();
100:     // World Bank returns array: [metadata, dataArray]
101:     if (!rawData || rawData.length < 2) {
102:       throw new Error('Invalid World Bank API response structure.');
103:     }
104: 
105:     const data = rawData[1];
106:     await setCache(cacheKey, JSON.stringify(data), 2592000); // Cache for 30 days
107: 
108:     return res.status(200).json({
109:       success: true,
110:       cached: false,
111:       data
112:     });
113:   } catch (err) {
114:     console.error('Inflation proxy error:', err);
115:     return res.status(500).json({
116:       success: false,
117:       error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch inflation metrics.' }
118:     });
119:   }
120: });
121: 
122: module.exports = router;

(End of file - total 122 lines)
