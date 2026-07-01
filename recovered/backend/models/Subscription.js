
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const SubscriptionSchema = new mongoose.Schema({
6:   userId: {
7:     type: mongoose.Schema.Types.ObjectId,
8:     ref: 'User',
9:     required: true,
10:     unique: true
11:   },
12:   plan: {
13:     type: String,
14:     enum: ['free', 'premium'],
15:     default: 'free'
16:   },
17:   stripeCustomerId: String,
18:   stripeSubscriptionId: String,
19:   status: {
20:     type: String,
21:     enum: ['active', 'canceled', 'past_due', 'unpaid', 'incomplete', 'trialing'],
22:     default: 'incomplete'
23:   },
24:   paymentStatus: String,
25:   expiresAt: {
26:     type: Date,
27:     required: true
28:   },
29:   createdAt: {
30:     type: Date,
31:     default: Date.now
32:   },
33:   updatedAt: {
34:     type: Date,
35:     default: Date.now
36:   }
37: });
38: 
39: SubscriptionSchema.pre('save', function (next) {
40:   this.updatedAt = new Date();
41:   next();
42: });
43: 
44: module.exports = mongoose.model('Subscription', SubscriptionSchema);

(End of file - total 44 lines)
