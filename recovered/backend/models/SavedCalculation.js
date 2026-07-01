
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const SavedCalculationSchema = new mongoose.Schema({
6:   userId: {
7:     type: mongoose.Schema.Types.ObjectId,
8:     ref: 'User',
9:     required: true,
10:     index: true
11:   },
12:   toolId: {
13:     type: String,
14:     required: true
15:   },
16:   title: {
17:     type: String,
18:     default: 'My Calculation'
19:   },
20:   inputs: {
21:     type: mongoose.Schema.Types.Mixed,
22:     required: true
23:   },
24:   outputs: {
25:     type: mongoose.Schema.Types.Mixed,
26:     required: true
27:   },
28:   createdAt: {
29:     type: Date,
30:     default: Date.now
31:   }
32: });
33: 
34: module.exports = mongoose.model('SavedCalculation', SavedCalculationSchema);

(End of file - total 34 lines)
