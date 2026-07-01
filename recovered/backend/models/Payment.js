
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const PaymentSchema = new mongoose.Schema({
6:   userId: {
7:     type: mongoose.Schema.Types.ObjectId,
8:     ref: 'User',
9:     required: true,
10:     index: true
11:   },
12:   stripeSessionId: {
13:     type: String,
14:     unique: true,
15:     required: true
16:   },
17:   stripePaymentIntentId: String,
18:   amount: {
19:     type: Number,
20:     required: true
21:   },
22:   currency: {
23:     type: String,
24:     default: 'usd'
25:   },
26:   status: {
27:     type: String,
28:     required: true
29:   },
30:   createdAt: {
31:     type: Date,
32:     default: Date.now
33:   }
34: });
35: 
36: module.exports = mongoose.model('Payment', PaymentSchema);

(End of file - total 36 lines)
