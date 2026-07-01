
1: 'use strict';
2: 
3: const redis = require('redis');
4: 
5: let redisClient = null;
6: let redisEnabled = false;
7: 
8: /**
9:  * Initialize Redis connection.
10:  * If REDIS_URL is not set or empty, uses in-memory fallback.
11:  * Call this during server startup and await it — never fire-and-forget.
12:  */
13: async function initRedis() {
14:   const url = process.env.REDIS_URL;
15: 
16:   if (!url) {
17:     console.log('  ║  📀 Redis:    disabled (no REDIS_URL — using in-memory cache)');
18:     redisEnabled = false;
19:     return;
20:   }
21: 
22:   redisClient = redis.createClient({ url });
23: 
24:   redisClient.on('error', (err) => {
25:     console.error('  ║  ⚠️  Redis client error (continuing with in-memory):', err.message);
26:   });
27: 
28:   try {
29:     await redisClient.connect();
30:     console.log('  ║  📀 Redis:    connected');
31:     redisEnabled = true;
32:   } catch (err) {
33:     console.error(`  ║  ❌ Redis:    failed to connect — ${err.message}`);
34:     console.log('  ║     Caching will use in-memory fallbacks.');
35:     redisClient = null;
36:     redisEnabled = false;
37:   }
38: }
39: 
40: function getRedisClient() {
41:   return redisClient;
42: }
43: 
44: function isRedisEnabled() {
45:   return redisEnabled;
46: }
47: 
48: module.exports = {
49:   initRedis,
50:   getRedisClient,
51:   isRedisEnabled
52: };

(End of file - total 52 lines)
