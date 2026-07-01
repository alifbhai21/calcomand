
1: 'use strict';
2: 
3: const express = require('express');
4: const router = express.Router();
5: const Favorite = require('../models/Favorite');
6: const { requireUser } = require('../middleware/auth');
7: 
8: const Tool = require('../models/Tool');
9: 
10: // POST /api/favorites
11: router.post('/', requireUser, async (req, res) => {
12:   try {
13:     const { toolId } = req.body;
14: 
15:     if (!toolId) {
16:       return res.status(400).json({
17:         success: false,
18:         error: { code: 'VALIDATION_ERROR', message: 'toolId is required.' }
19:       });
20:     }
21: 
22:     // Verify that the tool actually exists
23:     const toolExists = await Tool.findOne({ toolId: toolId.toLowerCase().trim() });
24:     if (!toolExists) {
25:       return res.status(404).json({
26:         success: false,
27:         error: { code: 'NOT_FOUND', message: `Tool '${toolId}' does not exist.` }
28:       });
29:     }
30: 
31:     // Check if duplicate
32:     const existing = await Favorite.findOne({ userId: req.user._id, toolId });
33:     if (existing) {
34:       return res.status(200).json({
35:         success: true,
36:         message: 'Tool is already in favorites.',
37:         favorite: existing
38:       });
39:     }
40: 
41:     const fav = await Favorite.create({
42:       userId: req.user._id,
43:       toolId
44:     });
45: 
46:     return res.status(201).json({
47:       success: true,
48:       message: 'Tool added to favorites.',
49:       favorite: fav
50:     });
51:   } catch (err) {
52:     console.error('Add favorite error:', err);
53:     return res.status(500).json({
54:       success: false,
55:       error: { code: 'INTERNAL_ERROR', message: 'Failed to save favorite.' }
56:     });
57:   }
58: });
59: 
60: // GET /api/favorites
61: router.get('/', requireUser, async (req, res) => {
62:   try {
63:     const favorites = await Favorite.find({ userId: req.user._id })
64:       .sort({ createdAt: -1 });
65: 
66:     return res.status(200).json({
67:       success: true,
68:       count: favorites.length,
69:       favorites
70:     });
71:   } catch (err) {
72:     console.error('Fetch favorites error:', err);
73:     return res.status(500).json({
74:       success: false,
75:       error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch favorites.' }
76:     });
77:   }
78: });
79: 
80: // DELETE /api/favorites/:id
81: router.delete('/:id', requireUser, async (req, res) => {
82:   try {
83:     const { id } = req.params;
84: 
85:     // Check if the id is toolId or ObjectId to be robust
86:     let query = { userId: req.user._id };
87:     if (id.match(/^[0-9a-fA-F]{24}$/)) {
88:       query._id = id;
89:     } else {
90:       query.toolId = id; // Allow deleting by slug/toolId e.g. 'loan-emi-calculator'
91:     }
92: 
93:     const fav = await Favorite.findOneAndDelete(query);
94: 
95:     if (!fav) {
96:       return res.status(404).json({
97:         success: false,
98:         error: { code: 'NOT_FOUND', message: 'Favorite not found.' }
99:       });
100:     }
101: 
102:     return res.status(200).json({
103:       success: true,
104:       message: 'Tool removed from favorites.'
105:     });
106:   } catch (err) {
107:     console.error('Delete favorite error:', err);
108:     return res.status(500).json({
109:       success: false,
110:       error: { code: 'INTERNAL_ERROR', message: 'Failed to delete favorite.' }
111:     });
112:   }
113: });
114: 
115: module.exports = router;

(End of file - total 115 lines)
