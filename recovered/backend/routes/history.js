
1: 'use strict';
2: 
3: const express = require('express');
4: const router = express.Router();
5: const CalculationHistory = require('../models/CalculationHistory');
6: const { requireUser } = require('../middleware/auth');
7: 
8: // POST /api/history/save
9: router.post('/save', requireUser, async (req, res) => {
10:   try {
11:     const { toolName, inputs, outputs } = req.body;
12: 
13:     if (!toolName || !inputs || !outputs) {
14:       return res.status(400).json({
15:         success: false,
16:         error: { code: 'VALIDATION_ERROR', message: 'toolName, inputs, and outputs are required.' }
17:       });
18:     }
19: 
20:     const historyEntry = await CalculationHistory.create({
21:       userId: req.user._id,
22:       toolName,
23:       inputs,
24:       outputs
25:     });
26: 
27:     return res.status(201).json({
28:       success: true,
29:       message: 'Calculation history saved successfully.',
30:       history: historyEntry
31:     });
32:   } catch (err) {
33:     console.error('Save history error:', err);
34:     return res.status(500).json({
35:       success: false,
36:       error: { code: 'INTERNAL_ERROR', message: 'Failed to save calculation history.' }
37:     });
38:   }
39: });
40: 
41: // GET /api/history
42: router.get('/', requireUser, async (req, res) => {
43:   try {
44:     const history = await CalculationHistory.find({ userId: req.user._id })
45:       .sort({ timestamp: -1 })
46:       .limit(100);
47: 
48:     return res.status(200).json({
49:       success: true,
50:       count: history.length,
51:       history
52:     });
53:   } catch (err) {
54:     console.error('Fetch history error:', err);
55:     return res.status(500).json({
56:       success: false,
57:       error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve calculation history.' }
58:     });
59:   }
60: });
61: 
62: module.exports = router;

(End of file - total 62 lines)
