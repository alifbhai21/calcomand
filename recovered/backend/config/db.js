
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: const dns = require('dns');
5: const { promisify } = require('util');
6: 
7: const resolveSrv = promisify(dns.resolveSrv);
8: const resolveTxt = promisify(dns.resolveTxt);
9: 
10: // Disable global sanitizeFilter as it sanitizes developers' own query operators (e.g. $in, $gte)
11: mongoose.set('sanitizeFilter', false);
12: 
13: /**
14:  * Resolve a mongodb+srv:// URI into a direct mongodb:// URI.
15:  * Avoids hangs when DNS TXT lookups are slow or unresponsive
16:  * (common on some Windows networks).
17:  */
18: async function resolveSrvUri(originalUri) {
19:   // Extract SRV hostname from mongodb+srv://<credentials>@<hostname>/<db>?<options>
20:   const match = originalUri.match(/^mongodb\+srv:\/\/([^@]+@)?([^/?]+)(\/[^?]*)?(\?.*)?$/);
21:   if (!match) return originalUri;
22: 
23:   const credentials = match[1] || '';
24:   const hostname = match[2];
25:   const dbPath = match[3] || '';
26:   const queryString = match[4] || '';
27: 
28:   // Resolve SRV record with a timeout
29:   console.log(`  ║  🔍 DNS SRV: _mongodb._tcp.${hostname}`);
30:   const srvRecords = await withTimeout(
31:     resolveSrv(`_mongodb._tcp.${hostname}`),
32:     5000,
33:     `SRV lookup timed out for ${hostname}`
34:   );
35:   console.log(`  ║  ✅ DNS SRV: ${srvRecords.length} replica(s) resolved`);
36: 
37:   // Build comma-separated host:port list from SRV records
38:   const hosts = srvRecords
39:     .sort((a, b) => a.priority - b.priority)
40:     .map((r) => `${r.name}:${r.port}`)
41:     .join(',');
42: 
43:   // Try TXT record for additional options (non-blocking — fallback if it times out)
44:   let extraOptions = '';
45:   try {
46:     const txtRecords = await withTimeout(resolveTxt(hostname), 3000, null);
47:     if (txtRecords && txtRecords.length > 0) {
48:       const params = txtRecords.flat().join('&');
49:       extraOptions = params ? `?${params}` : '';
50:     }
51:   } catch {
52:     // TXT lookup failed or timed out — use safe defaults
53:     extraOptions = '?tls=true&retryWrites=true&w=majority&authSource=admin';
54:   }
55: 
56:   // Merge the original query params with TXT options (original takes priority)
57:   let mergedOptions = queryString
58:     ? `${queryString}${extraOptions ? `&${extraOptions.slice(1)}` : ''}`
59:     : extraOptions;
60: 
61:   // Since mongodb+srv:// implies tls=true, we must ensure tls=true (or ssl=true)
62:   // is present in the direct connection options for MongoDB Atlas.
63:   if (!mergedOptions) {
64:     mergedOptions = '?tls=true';
65:   } else if (!mergedOptions.includes('tls=') && !mergedOptions.includes('ssl=')) {
66:     mergedOptions += '&tls=true';
67:   }
68: 
69:   const directUri = `mongodb://${credentials}${hosts}${dbPath}${mergedOptions}`;
70:   console.log(`  ║  📦 Resolved mongodb+srv:// → direct connection`);
71:   return directUri;
72: }
73: 
74: function withTimeout(promise, ms, timeoutMessage) {
75:   if (!timeoutMessage) {
76:     // If no timeout message, resolve with empty result on timeout
77:     return Promise.race([
78:       promise,
79:       new Promise((resolve) => setTimeout(() => resolve(null), ms)),
80:     ]);
81:   }
82:   return Promise.race([
83:     promise,
84:     new Promise((_, reject) =>
85:       setTimeout(() => reject(new Error(timeoutMessage)), ms)
86:     ),
87:   ]);
88: }
89: 
90: /**
91:  * Connect to MongoDB.
92:  * Automatically resolves mongodb+srv:// URIs to avoid DNS TXT hanging issues.
93:  */
94: async function connectDB() {
95:   const rawUri = process.env.MONGODB_URI;
96: 
97:   // Debug: log MONGODB_URI (mask password)
98:   if (rawUri) {
99:     const masked = rawUri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
100:     console.log(`  ║  📄 MONGODB_URI: ${masked}`);
101:   } else {
102:     console.error('  ║  ❌ MONGODB_URI is NOT SET');
103:   }
104: 
105:   if (!rawUri) {
106:     throw new Error('MONGODB_URI environment variable is not set. Check your .env file.');
107:   }
108: 
109:   let uri = rawUri;
110: 
111:   // Convert mongodb+srv:// → mongodb:// with pre-resolved DNS
112:   try {
113:     if (uri.startsWith('mongodb+srv://')) {
114:       uri = await resolveSrvUri(uri);
115:     }
116: 
117:     console.log(`  ║  🔗 Connecting to MongoDB...`);
118:     await mongoose.connect(uri, {
119:       maxPoolSize:       10,
120:       serverSelectionTimeoutMS: 8000,
121:       socketTimeoutMS:   45000,
122:     });
123: 
124:     console.log(`  ║  📦 DB:       MongoDB connected → ${mongoose.connection.host}`);
125:     console.log(`  ║     Database: ${mongoose.connection.name}`);
126:     console.log(`  ║     State:    ${mongoose.connection.readyState} (1 = connected)`);
127:   } catch (err) {
128:     // Debug: log full error stack
129:     console.error('  ║  ❌ MongoDB connection failed');
130:     console.error('  ║     Error name:    ', err.name);
131:     console.error('  ║     Error message: ', err.message);
132:     console.error('  ║     Full stack:');
133:     console.error(err.stack);
134: 
135:     // Disable command buffering globally so that queries throw/fallback immediately instead of hanging
136:     mongoose.set('bufferCommands', false);
137:     throw err;
138:   }
139: }
140: 
141: /**
142:  * Gracefully disconnect from MongoDB
143:  */
144: async function disconnectDB() {
145:   await mongoose.disconnect();
146:   console.log('🔌 MongoDB disconnected gracefully');
147: }
148: 
149: // Global Mongoose Mock Fallback for Offline Development Mode
150: function applyMongooseMocks() {
151:   if (process.env.NODE_ENV === 'production') return;
152: 
153:   const { readData, writeData } = require('./mockStore');
154: 
155:   const originalFindOne = mongoose.Model.findOne;
156:   const originalFind = mongoose.Model.find;
157:   const originalFindById = mongoose.Model.findById;
158:   const originalFindByIdAndUpdate = mongoose.Model.findByIdAndUpdate;
159:   const originalFindOneAndUpdate = mongoose.Model.findOneAndUpdate;
160:   const originalCountDocuments = mongoose.Model.countDocuments;
161:   const originalCreate = mongoose.Model.create;
162:   const originalSave = mongoose.Model.prototype.save;
163:   const originalUpdateOne = mongoose.Model.updateOne;
164: 
165:   function matchesQuery(item, query) {
166:     if (!query) return true;
167:     for (let key in query) {
168:       const val = query[key];
169:       if (key === '_id' || key === 'id') {
170:         const itemVal = item._id || item.id;
171:         if (String(itemVal) !== String(val)) return false;
172:         continue;
173:       }
174:       if (typeof val === 'object' && val !== null) {
175:         if ('$lt' in val) {
176:           if (new Date(item[key]) >= new Date(val.$lt)) return false;
177:         } else if ('$gt' in val) {
178:           if (new Date(item[key]) <= new Date(val.$gt)) return false;
179:         }
180:         continue;
181:       }
182:       if (item[key] !== val) return false;
183:     }
184:     return true;
185:   }
186: 
187:   mongoose.Model.findOne = function(query, ...args) {
188:     if (mongoose.connection.readyState !== 1) {
189:       const data = readData(this.modelName);
190:       const found = data.find(item => matchesQuery(item, query));
191:       if (found) {
192:         const doc = new this(found);
193:         doc._isMock = true;
194:         return {
195:           select: () => doc,
196:           exec: async () => doc,
197:           then: (resolve) => resolve(doc),
198:           catch: () => {}
199:         };
200:       }
201:       const promiseObj = {
202:         select: () => promiseObj,
203:         exec: async () => null,
204:         then: (resolve) => resolve(null),
205:         catch: () => {}
206:       };
207:       return promiseObj;
208:     }
209:     return originalFindOne.call(this, query, ...args);
210:   };
211: 
212:   mongoose.Model.find = function(query, ...args) {
213:     if (mongoose.connection.readyState !== 1) {
214:       const data = readData(this.modelName);
215:       const found = data.filter(item => matchesQuery(item, query)).map(item => {
216:         const doc = new this(item);
217:         doc._isMock = true;
218:         return doc;
219:       });
220:       const promiseObj = {
221:         select: () => promiseObj,
222:         sort: () => promiseObj,
223:         limit: () => promiseObj,
224:         exec: async () => found,
225:         then: (resolve) => resolve(found),
226:         catch: () => {}
227:       };
228:       return promiseObj;
229:     }
230:     return originalFind.call(this, query, ...args);
231:   };
232: 
233:   mongoose.Model.findById = function(id, ...args) {
234:     if (mongoose.connection.readyState !== 1) {
235:       return this.findOne({ _id: id }, ...args);
236:     }
237:     return originalFindById.call(this, id, ...args);
238:   };
239: 
240:   mongoose.Model.findByIdAndUpdate = function(id, update, options, ...args) {
241:     if (mongoose.connection.readyState !== 1) {
242:       const data = readData(this.modelName);
243:       const idx = data.findIndex(item => String(item._id || item.id) === String(id));
244:       if (idx !== -1) {
245:         const updated = { ...data[idx], ...update, updatedAt: new Date() };
246:         data[idx] = updated;
247:         writeData(this.modelName, data);
248:         const doc = new this(updated);
249:         doc._isMock = true;
250:         return doc;
251:       }
252:       return null;
253:     }
254:     return originalFindByIdAndUpdate.call(this, id, update, options, ...args);
255:   };
256: 
257:   mongoose.Model.findOneAndUpdate = function(query, update, options, ...args) {
258:     if (mongoose.connection.readyState !== 1) {
259:       const data = readData(this.modelName);
260:       const idx = data.findIndex(item => matchesQuery(item, query));
261:       if (idx !== -1) {
262:         let updated = { ...data[idx] };
263:         if (update) {
264:           if (update.$inc) {
265:             for (let key in update.$inc) {
266:               updated[key] = (updated[key] || 0) + update.$inc[key];
267:             }
268:           }
269:           if (update.$set) {
270:             updated = { ...updated, ...update.$set };
271:           }
272:           for (let key in update) {
273:             if (!key.startsWith('$')) {
274:               updated[key] = update[key];
275:             }
276:           }
277:         }
278:         updated.updatedAt = new Date();
279:         data[idx] = updated;
280:         writeData(this.modelName, data);
281:         const doc = new this(updated);
282:         doc._isMock = true;
283:         return doc;
284:       } else if (options && options.upsert) {
285:         let newItem = {
286:           _id: 'mock_' + Math.random().toString(36).substr(2, 9),
287:           createdAt: new Date(),
288:           updatedAt: new Date()
289:         };
290:         for (let key in query) {
291:           if (!key.startsWith('$')) {
292:             newItem[key] = query[key];
293:           }
294:         }
295:         if (update) {
296:           if (update.$inc) {
297:             for (let key in update.$inc) {
298:               newItem[key] = (newItem[key] || 0) + update.$inc[key];
299:             }
300:           }
301:           if (update.$set) {
302:             newItem = { ...newItem, ...update.$set };
303:           }
304:           for (let key in update) {
305:             if (!key.startsWith('$')) {
306:               newItem[key] = update[key];
307:             }
308:           }
309:         }
310:         data.push(newItem);
311:         writeData(this.modelName, data);
312:         const doc = new this(newItem);
313:         doc._isMock = true;
314:         return doc;
315:       }
316:       return null;
317:     }
318:     return originalFindOneAndUpdate.call(this, query, update, options, ...args);
319:   };
320: 
321:   mongoose.Model.create = async function(doc, ...args) {
322:     if (mongoose.connection.readyState !== 1) {
323:       const data = readData(this.modelName);
324:       const docsToCreate = Array.isArray(doc) ? doc : [doc];
325:       const createdDocs = docsToCreate.map(d => {
326:         const newDoc = {
327:           _id: 'mock_' + Math.random().toString(36).substr(2, 9),
328:           createdAt: new Date(),
329:           updatedAt: new Date(),
330:           ...d
331:         };
332:         data.push(newDoc);
333:         return new this(newDoc);
334:       });
335:       writeData(this.modelName, data);
336:       return Array.isArray(doc) ? createdDocs : createdDocs[0];
337:     }
338:     return originalCreate.call(this, doc, ...args);
339:   };
340: 
341:   mongoose.Model.prototype.save = async function(...args) {
342:     if (mongoose.connection.readyState !== 1 || this._isMock) {
343:       const modelName = this.constructor.modelName;
344:       const data = readData(modelName);
345:       const docObj = this.toObject();
346:       if (!docObj._id) {
347:         docObj._id = 'mock_' + Math.random().toString(36).substr(2, 9);
348:       }
349:       const idx = data.findIndex(item => String(item._id) === String(docObj._id));
350:       if (idx !== -1) {
351:         data[idx] = { ...data[idx], ...docObj, updatedAt: new Date() };
352:       } else {
353:         data.push(docObj);
354:       }
355:       writeData(modelName, data);
356:       return this;
357:     }
358:     return originalSave.call(this, ...args);
359:   };
360: 
361:   mongoose.Model.countDocuments = function(query, ...args) {
362:     if (mongoose.connection.readyState !== 1) {
363:       const data = readData(this.modelName);
364:       const count = data.filter(item => matchesQuery(item, query)).length;
365:       return {
366:         exec: async () => count,
367:         then: (resolve) => resolve(count),
368:         catch: () => {}
369:       };
370:     }
371:     return originalCountDocuments.call(this, query, ...args);
372:   };
373: 
374:   mongoose.Model.updateOne = function(query, update, ...args) {
375:     if (mongoose.connection.readyState !== 1) {
376:       const data = readData(this.modelName);
377:       const idx = data.findIndex(item => matchesQuery(item, query));
378:       if (idx !== -1) {
379:         data[idx] = { ...data[idx], ...update, updatedAt: new Date() };
380:         writeData(this.modelName, data);
381:       }
382:       return {
383:         exec: async () => ({ nModified: 1 }),
384:         then: (resolve) => resolve({ nModified: 1 }),
385:         catch: () => {}
386:       };
387:     }
388:     return originalUpdateOne.call(this, query, update, ...args);
389:   };
390: }
391: 
392: // Register background error handler to prevent crashing
393: mongoose.connection.on('error', (err) => {
394:   console.error('  ║  ⚠️  Mongoose background connection error');
395:   console.error('  ║     Message:', err.message);
396:   console.error('  ║     State:  ', mongoose.connection.readyState);
397:   if (process.env.NODE_ENV !== 'production') {
398:     console.error('  ║     Stack:');
399:     console.error(err.stack);
400:   }
401: });
402: 
403: applyMongooseMocks();
404: 
405: module.exports = { connectDB, disconnectDB };

(End of file - total 405 lines)
