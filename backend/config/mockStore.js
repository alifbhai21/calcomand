'use strict';

const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../.data');

// Ensure database directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function getFilePath(collectionName) {
  // Normalize collection name to lowercase to map correctly to filenames
  const name = collectionName.toLowerCase();
  return path.join(dataDir, `${name}.json`);
}

function readData(collectionName) {
  try {
    const filePath = getFilePath(collectionName);
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content || '[]');
  } catch (err) {
    console.error(`Error reading mock collection ${collectionName}:`, err.message);
    return [];
  }
}

function writeData(collectionName, data) {
  try {
    const filePath = getFilePath(collectionName);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing mock collection ${collectionName}:`, err.message);
  }
}

module.exports = {
  readData,
  writeData
};
