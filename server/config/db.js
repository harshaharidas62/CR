const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  // If MONGO_URI points only to the server root (e.g. mongodb://localhost:27017/),
  // explicitly select the mini_crm database so data is never written to "test".
  const options = {};
  const uriWithoutQuery = mongoUri.split('?')[0];
  const hasDbName = /^mongodb(\+srv)?:\/\/[^/]+\/[^/]+/.test(uriWithoutQuery);
  if (!hasDbName) {
    options.dbName = process.env.MONGO_DB_NAME || 'mini_crm';
  }

  const conn = await mongoose.connect(mongoUri, options);
  console.log(
    `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
  );
  return conn;
};

module.exports = connectDB;
