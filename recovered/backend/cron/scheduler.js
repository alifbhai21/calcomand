
1: 'use strict';
2: 
3: const cron = require('node-cron');
4: const logger = require('../utils/logger');
5: const Subscription = require('../models/Subscription');
6: const User = require('../models/User');
7: 
8: function initScheduler() {
9:   console.log('⏰ Initializing node-cron background scheduler...');
10: 
11:   // 1. Refresh currency exchange rates cache daily at midnight
12:   cron.schedule('0 0 * * *', async () => {
13:     logger.info('Running cron job: Daily Currency Cache Refresh');
14:     try {
15:       const from = 'USD';
16:       const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${from}`);
17:       if (response.ok) {
18:         const data = await response.json();
19:         const { getRedisClient } = require('../config/redis');
20:         const redisClient = getRedisClient();
21:         if (redisClient) {
22:           await redisClient.set(`currency_rate_${from}`, JSON.stringify(data), { EX: 86400 });
23:           logger.info('Daily currency cache successfully updated via cron.');
24:         }
25:       }
26:     } catch (err) {
27:       logger.error('Cron error - Daily Currency Cache Refresh failed: %s', err.message);
28:     }
29:   });
30: 
31:   // 2. Check for expired subscriptions and demote users daily at 1:00 AM
32:   cron.schedule('0 1 * * *', async () => {
33:     logger.info('Running cron job: Subscription Validity Check');
34:     try {
35:       const expiredSubscriptions = await Subscription.find({
36:         plan: 'premium',
37:         expiresAt: { $lt: new Date() }
38:       });
39: 
40:       for (const sub of expiredSubscriptions) {
41:         sub.plan = 'free';
42:         sub.status = 'expired';
43:         await sub.save();
44: 
45:         await User.findByIdAndUpdate(sub.userId, { role: 'user' });
46:         logger.info(`Subscription expired for user ${sub.userId}. Demoted to free role.`);
47:       }
48:     } catch (err) {
49:       logger.error('Cron error - Subscription Validity Check failed: %s', err.message);
50:     }
51:   });
52: }
53: 
54: module.exports = { initScheduler };

(End of file - total 54 lines)
