
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const CalculationHistorySchema = new mongoose.Schema({
6:   userId: {
7:     type: mongoose.Schema.Types.ObjectId,
8:     ref: 'User',
9:     required: true,
10:     index: true
11:   },
12:   // Legacy fields
13:   toolName: {
14:     type: String,
15:     required: true
16:   },
17:   inputs: {
18:     type: mongoose.Schema.Types.Mixed,
19:     required: true
20:   },
21:   outputs: {
22:     type: mongoose.Schema.Types.Mixed,
23:     required: true
24:   },
25:   timestamp: {
26:     type: Date,
27:     default: Date.now,
28:     index: true
29:   },
30:   // New production fields
31:   calculatorType: {
32:     type: String,
33:     required: true
34:   },
35:   inputData: {
36:     type: mongoose.Schema.Types.Mixed,
37:     required: true
38:   },
39:   result: {
40:     type: mongoose.Schema.Types.Mixed,
41:     required: true
42:   },
43:   createdAt: {
44:     type: Date,
45:     default: Date.now,
46:     index: true
47:   }
48: });
49: 
50: // Pre-validate hook to automatically synchronize legacy and new fields
51: CalculationHistorySchema.pre('validate', function(next) {
52:   if (this.toolName && !this.calculatorType) {
53:     this.calculatorType = this.toolName;
54:   } else if (this.calculatorType && !this.toolName) {
55:     this.toolName = this.calculatorType;
56:   }
57: 
58:   if (this.inputs && !this.inputData) {
59:     this.inputData = this.inputs;
60:   } else if (this.inputData && !this.inputs) {
61:     this.inputs = this.inputData;
62:   }
63: 
64:   if (this.outputs && !this.result) {
65:     this.result = this.outputs;
66:   } else if (this.result && !this.outputs) {
67:     this.outputs = this.result;
68:   }
69: 
70:   if (this.timestamp && !this.createdAt) {
71:     this.createdAt = this.timestamp;
72:   } else if (this.createdAt && !this.timestamp) {
73:     this.timestamp = this.createdAt;
74:   }
75: 
76:   next();
77: });
78: 
79: // Optimized compound indexes for user history retrieval, filtering, and sorting
80: CalculationHistorySchema.index({ userId: 1, createdAt: -1 });
81: CalculationHistorySchema.index({ userId: 1, timestamp: -1 });
82: CalculationHistorySchema.index({ userId: 1, calculatorType: 1 });
83: CalculationHistorySchema.index({ userId: 1, toolName: 1 });
84: 
85: module.exports = mongoose.model('CalculationHistory', CalculationHistorySchema);

(End of file - total 85 lines)
