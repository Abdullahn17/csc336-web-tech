// MongoDB connection
const { MongoClient } = require('mongodb');

const url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });

module.exports = { client, db: client.db('shopeasy') };
