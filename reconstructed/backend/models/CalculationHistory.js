
'use strict';

const mongoose = require('mongoose');

const CalculationHistorySchema = new mongoose.Schema({
userId: {
type: mongoose.Schema.Types.ObjectId,
ref: 'User',
required: true,
index: true
},
// Legacy fields
toolName: {
type: String,
required: true
},
inputs: {
type: mongoose.Schema.Types.Mixed,
required: true
},
outputs: {
type: mongoose.Schema.Types.Mixed,
required: true
},
timestamp: {
type: Date,
default: Date.now,
index: true
},
// New production fields
calculatorType: {
type: String,
required: true
},
inputData: {
type: mongoose.Schema.Types.Mixed,
required: true
},
result: {
type: mongoose.Schema.Types.Mixed,
required: true
},
createdAt: {
type: Date,
default: Date.now,
index: true
}
});

// Pre-validate hook to automatically synchronize legacy and new fields
CalculationHistorySchema.pre('validate', function(next) {
if (this.toolName && !this.calculatorType) {
this.calculatorType = this.toolName;
} else if (this.calculatorType && !this.toolName) {
this.toolName = this.calculatorType;
}

if (this.inputs && !this.inputData) {
this.inputData = this.inputs;
} else if (this.inputData && !this.inputs) {
this.inputs = this.inputData;
}

if (this.outputs && !this.result) {
this.result = this.outputs;
} else if (this.result && !this.outputs) {
this.outputs = this.result;
}

if (this.timestamp && !this.createdAt) {
this.createdAt = this.timestamp;
} else if (this.createdAt && !this.timestamp) {
this.timestamp = this.createdAt;
}

next();
});

// Optimized compound indexes for user history retrieval, filtering, and sorting
CalculationHistorySchema.index({ userId: 1, createdAt: -1 });
CalculationHistorySchema.index({ userId: 1, timestamp: -1 });
CalculationHistorySchema.index({ userId: 1, calculatorType: 1 });
CalculationHistorySchema.index({ userId: 1, toolName: 1 });

module.exports = mongoose.model('CalculationHistory', CalculationHistorySchema);
