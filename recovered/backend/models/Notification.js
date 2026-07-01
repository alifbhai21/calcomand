
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const NotificationSchema = new mongoose.Schema({
6:   userId: {
7:     type: mongoose.Schema.Types.ObjectId,
8:     ref: 'User',
9:     required: true,
10:     index: true
11:   },
12:   type: {
13:     type: String,
14:     enum: ['premium_expiry', 'reminder', 'system'],
15:     default: 'system'
16:   },
17:   title: {
18:     type: String,
19:     required: true
20:   },
21:   message: {
22:     type: String,
23:     required: true
24:   },
25:   isRead: {
26:     type: Boolean,
27:     default: false
28:   },
29:   createdAt: {
30:     type: Date,
31:     default: Date.now
32:   }
33: });
34: 
35: module.exports = mongoose.model('Notification', NotificationSchema);

(End of file - total 35 lines)
