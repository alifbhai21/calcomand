
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const FavoriteSchema = new mongoose.Schema({
6:   userId: {
7:     type: mongoose.Schema.Types.ObjectId,
8:     ref: 'User',
9:     required: true
10:   },
11:   toolId: {
12:     type: String,
13:     required: true
14:   },
15:   createdAt: {
16:     type: Date,
17:     default: Date.now
18:   }
19: });
20: 
21: // Ensure a user can only favorite a tool once
22: FavoriteSchema.index({ userId: 1, toolId: 1 }, { unique: true });
23: 
24: module.exports = mongoose.model('Favorite', FavoriteSchema);

(End of file - total 24 lines)
