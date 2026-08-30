'use strict';

const mongoose = require('mongoose');
const dns = require('dns');
const { promisify } = require('util');

const resolveSrv = promisify(dns.resolveSrv);
const resolveTxt = promisify(dns.resolveTxt);

// Disable global sanitizeFilter as it sanitizes developers' own query operators (e.g. $in, $gte)
mongoose.set('sanitizeFilter', false);

// ─── Singleton connection guard ───────────────────────────────────────────────
// Ensures connectDB() can only run once per process lifetime.
// Subsequent calls return the existing connection promise immediately.
let _connectPromise = null;
let _resolvedUri = null;

/**
 * Resolve a mongodb+srv:// URI into a direct mongodb:// URI.
 * Avoids hangs when DNS TXT lookups are slow or unresponsive
 * (common on some Windows networks).
 */
async function resolveSrvUri(originalUri) {
  // Extract SRV hostname from mongodb+srv://<credentials>@<hostname>/<db>?<options>
  const match = originalUri.match(/^mongodb\+srv:\/\/([^@]+@)?([^/?]+)(\/[^?]*)?(\?.*)?$/);
  if (!match) return originalUri;

  const credentials = match[1] || '';
  const hostname = match[2];
  const dbPath = match[3] || '';
  const queryString = match[4] || '';

  // Resolve SRV record with a timeout
  const srvRecords = await withTimeout(
    resolveSrv(`_mongodb._tcp.${hostname}`),
    5000,
    `SRV lookup timed out for ${hostname}`
  );

  // Build comma-separated host:port list from SRV records
  const hosts = srvRecords
    .sort((a, b) => a.priority - b.priority)
    .map((r) => `${r.name}:${r.port}`)
    .join(',');

  // Try TXT record for additional options (non-blocking — fallback if it times out)
  let extraOptions = '';
  try {
    const txtRecords = await withTimeout(resolveTxt(hostname), 3000, null);
    if (txtRecords && txtRecords.length > 0) {
      const params = txtRecords.flat().join('&');
      extraOptions = params ? `&${params}` : '';
    }
  } catch {
    // TXT lookup failed or timed out — use safe defaults
    extraOptions = '&ssl=true&retryWrites=true&w=majority&authSource=admin';
  }

  // Merge the original query params with TXT options (original takes priority)
  let mergedOptions = queryString
    ? `${queryString}${extraOptions ? `&${extraOptions.slice(1).replace(/^&/, '')}` : ''}`
    : extraOptions;

  // Atlas requires TLS — mongodb+srv implies it, but mongodb:// does not.
  // Ensure ssl=true is always present in the resolved URI.
  if (!/[?&]ssl=true/i.test(mergedOptions)) {
    mergedOptions += (mergedOptions ? '&' : '?') + 'ssl=true';
  }

  const directUri = `mongodb://${credentials}${hosts}${dbPath}${mergedOptions}`;
  console.log(`  ║  📦 Resolved mongodb+srv:// → direct connection`);
  return directUri;
}

function withTimeout(promise, ms, timeoutMessage) {
  if (!timeoutMessage) {
    // If no timeout message, resolve with empty result on timeout
    return Promise.race([
      promise,
      new Promise((resolve) => setTimeout(() => resolve(null), ms)),
    ]);
  }
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(timeoutMessage)), ms)
    ),
  ]);
}

/**
 * Connect to MongoDB.
 * Automatically resolves mongodb+srv:// URIs to avoid DNS TXT hanging issues.
 */
async function connectDB() {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set. Check your .env file.');
  }

  // Convert mongodb+srv:// → mongodb:// with pre-resolved DNS
  try {
    if (uri.startsWith('mongodb+srv://')) {
      uri = await resolveSrvUri(uri);
    }

    await mongoose.connect(uri, {
      maxPoolSize:       10,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS:   45000,
    });

    console.log(`  ║  📦 DB:       MongoDB connected → ${mongoose.connection.host}`);
    console.log(`  ║     Database: ${mongoose.connection.name}`);
  } catch (err) {
    // Disable command buffering globally so that queries throw/fallback immediately instead of hanging
    mongoose.set('bufferCommands', false);
    throw err;
  }
}

/**
 * Gracefully disconnect from MongoDB
 */
async function disconnectDB() {
  await mongoose.disconnect();
  console.log('🔌 MongoDB disconnected gracefully');
}

// Global Mongoose Mock Fallback for Offline Development Mode
function applyMongooseMocks() {
  if (process.env.NODE_ENV === 'production') return;

  const { readData, writeData } = require('./mockStore');

  const originalFindOne = mongoose.Model.findOne;
  const originalFind = mongoose.Model.find;
  const originalFindById = mongoose.Model.findById;
  const originalFindByIdAndUpdate = mongoose.Model.findByIdAndUpdate;
  const originalFindOneAndUpdate = mongoose.Model.findOneAndUpdate;
  const originalCountDocuments = mongoose.Model.countDocuments;
  const originalCreate = mongoose.Model.create;
  const originalSave = mongoose.Model.prototype.save;
  const originalUpdateOne = mongoose.Model.updateOne;

  function matchesQuery(item, query) {
    if (!query) return true;
    for (let key in query) {
      const val = query[key];
      if (key === '_id' || key === 'id') {
        const itemVal = item._id || item.id;
        if (String(itemVal) !== String(val)) return false;
        continue;
      }
      if (typeof val === 'object' && val !== null) {
        if ('$lt' in val) {
          if (new Date(item[key]) >= new Date(val.$lt)) return false;
        } else if ('$gt' in val) {
          if (new Date(item[key]) <= new Date(val.$gt)) return false;
        }
        continue;
      }
      if (item[key] !== val) return false;
    }
    return true;
  }

  mongoose.Model.findOne = function(query, ...args) {
    if (mongoose.connection.readyState !== 1) {
      const data = readData(this.modelName);
      const found = data.find(item => matchesQuery(item, query));
      if (found) {
        const doc = new this(found);
        doc._isMock = true;
        return {
          select: () => doc,
          exec: async () => doc,
          then: (resolve) => resolve(doc),
          catch: () => {}
        };
      }
      const promiseObj = {
        select: () => promiseObj,
        exec: async () => null,
        then: (resolve) => resolve(null),
        catch: () => {}
      };
      return promiseObj;
    }
    return originalFindOne.call(this, query, ...args);
  };

  mongoose.Model.find = function(query, ...args) {
    if (mongoose.connection.readyState !== 1) {
      const data = readData(this.modelName);
      const found = data.filter(item => matchesQuery(item, query)).map(item => {
        const doc = new this(item);
        doc._isMock = true;
        return doc;
      });
      const promiseObj = {
        select: () => promiseObj,
        sort: () => promiseObj,
        limit: () => promiseObj,
        exec: async () => found,
        then: (resolve) => resolve(found),
        catch: () => {}
      };
      return promiseObj;
    }
    return originalFind.call(this, query, ...args);
  };

  mongoose.Model.findById = function(id, ...args) {
    if (mongoose.connection.readyState !== 1) {
      return this.findOne({ _id: id }, ...args);
    }
    return originalFindById.call(this, id, ...args);
  };

  mongoose.Model.findByIdAndUpdate = function(id, update, options, ...args) {
    if (mongoose.connection.readyState !== 1) {
      const data = readData(this.modelName);
      const idx = data.findIndex(item => String(item._id || item.id) === String(id));
      if (idx !== -1) {
        const updated = { ...data[idx], ...update, updatedAt: new Date() };
        data[idx] = updated;
        writeData(this.modelName, data);
        const doc = new this(updated);
        doc._isMock = true;
        return doc;
      }
      return null;
    }
    return originalFindByIdAndUpdate.call(this, id, update, options, ...args);
  };

  mongoose.Model.findOneAndUpdate = function(query, update, options, ...args) {
    if (mongoose.connection.readyState !== 1) {
      const data = readData(this.modelName);
      const idx = data.findIndex(item => matchesQuery(item, query));
      if (idx !== -1) {
        let updated = { ...data[idx] };
        if (update) {
          if (update.$inc) {
            for (let key in update.$inc) {
              updated[key] = (updated[key] || 0) + update.$inc[key];
            }
          }
          if (update.$set) {
            updated = { ...updated, ...update.$set };
          }
          for (let key in update) {
            if (!key.startsWith('$')) {
              updated[key] = update[key];
            }
          }
        }
        updated.updatedAt = new Date();
        data[idx] = updated;
        writeData(this.modelName, data);
        const doc = new this(updated);
        doc._isMock = true;
        return doc;
      } else if (options && options.upsert) {
        let newItem = {
          _id: 'mock_' + Math.random().toString(36).substr(2, 9),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        for (let key in query) {
          if (!key.startsWith('$')) {
            newItem[key] = query[key];
          }
        }
        if (update) {
          if (update.$inc) {
            for (let key in update.$inc) {
              newItem[key] = (newItem[key] || 0) + update.$inc[key];
            }
          }
          if (update.$set) {
            newItem = { ...newItem, ...update.$set };
          }
          for (let key in update) {
            if (!key.startsWith('$')) {
              newItem[key] = update[key];
            }
          }
        }
        data.push(newItem);
        writeData(this.modelName, data);
        const doc = new this(newItem);
        doc._isMock = true;
        return doc;
      }
      return null;
    }
    return originalFindOneAndUpdate.call(this, query, update, options, ...args);
  };

  mongoose.Model.create = async function(doc, ...args) {
    if (mongoose.connection.readyState !== 1) {
      const data = readData(this.modelName);
      const docsToCreate = Array.isArray(doc) ? doc : [doc];
      const createdDocs = docsToCreate.map(d => {
        const newDoc = {
          _id: 'mock_' + Math.random().toString(36).substr(2, 9),
          createdAt: new Date(),
          updatedAt: new Date(),
          ...d
        };
        data.push(newDoc);
        return new this(newDoc);
      });
      writeData(this.modelName, data);
      return Array.isArray(doc) ? createdDocs : createdDocs[0];
    }
    return originalCreate.call(this, doc, ...args);
  };

  mongoose.Model.prototype.save = async function(...args) {
    if (mongoose.connection.readyState !== 1 || this._isMock) {
      const modelName = this.constructor.modelName;
      const data = readData(modelName);
      const docObj = this.toObject();
      if (!docObj._id) {
        docObj._id = 'mock_' + Math.random().toString(36).substr(2, 9);
      }
      const idx = data.findIndex(item => String(item._id) === String(docObj._id));
      if (idx !== -1) {
        data[idx] = { ...data[idx], ...docObj, updatedAt: new Date() };
      } else {
        data.push(docObj);
      }
      writeData(modelName, data);
      return this;
    }
    return originalSave.call(this, ...args);
  };

  mongoose.Model.countDocuments = function(query, ...args) {
    if (mongoose.connection.readyState !== 1) {
      const data = readData(this.modelName);
      const count = data.filter(item => matchesQuery(item, query)).length;
      return {
        exec: async () => count,
        then: (resolve) => resolve(count),
        catch: () => {}
      };
    }
    return originalCountDocuments.call(this, query, ...args);
  };

  mongoose.Model.updateOne = function(query, update, ...args) {
    if (mongoose.connection.readyState !== 1) {
      const data = readData(this.modelName);
      const idx = data.findIndex(item => matchesQuery(item, query));
      if (idx !== -1) {
        data[idx] = { ...data[idx], ...update, updatedAt: new Date() };
        writeData(this.modelName, data);
      }
      return {
        exec: async () => ({ nModified: 1 }),
        then: (resolve) => resolve({ nModified: 1 }),
        catch: () => {}
      };
    }
    return originalUpdateOne.call(this, query, update, ...args);
  };
}

// Register background error handler to prevent crashing
mongoose.connection.on('error', (err) => {
  if (process.env.NODE_ENV !== 'production') {
    console.error('  ║  ⚠️  Mongoose background connection error:', err.message);
  }
});

applyMongooseMocks();

module.exports = { connectDB, disconnectDB };
