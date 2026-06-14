'use strict';

const cron = require('node-cron');
const logger = require('../utils/logger');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

function initScheduler() {
  console.log('⏰ Initializing node-cron background scheduler...');

  // 1. Refresh currency exchange rates cache daily at midnight
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running cron job: Daily Currency Cache Refresh');
    try {
      const from = 'USD';
      const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${from}`);
      if (response.ok) {
        const data = await response.json();
        const { getRedisClient } = require('../config/redis');
        const redisClient = getRedisClient();
        if (redisClient) {
          await redisClient.set(`currency_rate_${from}`, JSON.stringify(data), { EX: 86400 });
          logger.info('Daily currency cache successfully updated via cron.');
        }
      }
    } catch (err) {
      logger.error('Cron error - Daily Currency Cache Refresh failed: %s', err.message);
    }
  });

  // 2. Check for expired subscriptions and demote users daily at 1:00 AM
  cron.schedule('0 1 * * *', async () => {
    logger.info('Running cron job: Subscription Validity Check');
    try {
      const expiredSubscriptions = await Subscription.find({
        plan: 'premium',
        expiresAt: { $lt: new Date() }
      });

      for (const sub of expiredSubscriptions) {
        sub.plan = 'free';
        sub.status = 'expired';
        await sub.save();

        await User.findByIdAndUpdate(sub.userId, { role: 'user' });
        logger.info(`Subscription expired for user ${sub.userId}. Demoted to free role.`);
      }
    } catch (err) {
      logger.error('Cron error - Subscription Validity Check failed: %s', err.message);
    }
  });
}

module.exports = { initScheduler };
