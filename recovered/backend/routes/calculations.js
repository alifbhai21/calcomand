
1: 'use strict';
2: 
3: const express = require('express');
4: const router = express.Router();
5: const SavedCalculation = require('../models/SavedCalculation');
6: const { requireUser } = require('../middleware/auth');
7: 
8: // POST /api/calculations/save
9: router.post('/save', requireUser, async (req, res) => {
10:   try {
11:     const { toolId, title, inputs, outputs } = req.body;
12: 
13:     if (!toolId || !inputs || !outputs) {
14:       return res.status(400).json({
15:         success: false,
16:         error: { code: 'VALIDATION_ERROR', message: 'toolId, inputs, and outputs are required.' }
17:       });
18:     }
19: 
20:     const savedCalc = await SavedCalculation.create({
21:       userId: req.user._id,
22:       toolId,
23:       title: title || 'Saved Calculation',
24:       inputs,
25:       outputs
26:     });
27: 
28:     return res.status(201).json({
29:       success: true,
30:       message: 'Calculation saved permanently.',
31:       calculation: savedCalc
32:     });
33:   } catch (err) {
34:     console.error('Save calculation error:', err);
35:     return res.status(500).json({
36:       success: false,
37:       error: { code: 'INTERNAL_ERROR', message: 'Failed to save calculation.' }
38:     });
39:   }
40: });
41: 
42: // GET /api/calculations
43: router.get('/', requireUser, async (req, res) => {
44:   try {
45:     const calculations = await SavedCalculation.find({ userId: req.user._id })
46:       .sort({ createdAt: -1 });
47: 
48:     return res.status(200).json({
49:       success: true,
50:       count: calculations.length,
51:       calculations
52:     });
53:   } catch (err) {
54:     console.error('Fetch calculations error:', err);
55:     return res.status(500).json({
56:       success: false,
57:       error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch saved calculations.' }
58:     });
59:   }
60: });
61: 
62: // DELETE /api/calculations/:id
63: router.delete('/:id', requireUser, async (req, res) => {
64:   try {
65:     const { id } = req.params;
66: 
67:     const mongoose = require('mongoose');
68:     if (!mongoose.Types.ObjectId.isValid(id)) {
69:       return res.status(400).json({
70:         success: false,
71:         error: { code: 'VALIDATION_ERROR', message: 'Invalid calculation ID format.' }
72:       });
73:     }
74: 
75:     const calc = await SavedCalculation.findOneAndDelete({ _id: id, userId: req.user._id });
76: 
77:     if (!calc) {
78:       return res.status(404).json({
79:         success: false,
80:         error: { code: 'NOT_FOUND', message: 'Saved calculation not found or not owned by user.' }
81:       });
82:     }
83: 
84:     return res.status(200).json({
85:       success: true,
86:       message: 'Saved calculation deleted successfully.'
87:     });
88:   } catch (err) {
89:     console.error('Delete calculation error:', err);
90:     return res.status(500).json({
91:       success: false,
92:       error: { code: 'INTERNAL_ERROR', message: 'Failed to delete saved calculation.' }
93:     });
94:   }
95: });
96: 
97: module.exports = router;

(End of file - total 97 lines)
