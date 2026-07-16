const dns = require("node:dns");

dns.setServers([
  "1.1.1.1",
  "8.8.8.8"
]);

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[INFO] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(error);   // <-- add this
    console.error(`[ERROR] MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
