
1: 'use strict';
2: 
3: const fs = require('fs');
4: const path = require('path');
5: 
6: const dataDir = path.join(__dirname, '../../.data');
7: 
8: // Ensure database directory exists
9: if (!fs.existsSync(dataDir)) {
10:   fs.mkdirSync(dataDir, { recursive: true });
11: }
12: 
13: function getFilePath(collectionName) {
14:   // Normalize collection name to lowercase to map correctly to filenames
15:   const name = collectionName.toLowerCase();
16:   return path.join(dataDir, `${name}.json`);
17: }
18: 
19: function readData(collectionName) {
20:   try {
21:     const filePath = getFilePath(collectionName);
22:     if (!fs.existsSync(filePath)) {
23:       return [];
24:     }
25:     const content = fs.readFileSync(filePath, 'utf8');
26:     return JSON.parse(content || '[]');
27:   } catch (err) {
28:     console.error(`Error reading mock collection ${collectionName}:`, err.message);
29:     return [];
30:   }
31: }
32: 
33: function writeData(collectionName, data) {
34:   try {
35:     const filePath = getFilePath(collectionName);
36:     fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
37:   } catch (err) {
38:     console.error(`Error writing mock collection ${collectionName}:`, err.message);
39:   }
40: }
41: 
42: module.exports = {
43:   readData,
44:   writeData
45: };

(End of file - total 45 lines)
