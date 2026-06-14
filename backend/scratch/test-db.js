const mongoose = require('mongoose');
const dns = require('dns');

if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const uri = 'mongodb+srv://alifbhai2124_db_user:eZWjKFVZGKKpBOVc@cluster2.arkjebj.mongodb.net/CalcCommand';

async function test() {
  console.log('Connecting...');
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('Connected successfully!');
    await mongoose.disconnect();
    console.log('Disconnected.');
  } catch (err) {
    console.error('Error connecting:', err);
  }
}

test();
