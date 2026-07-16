require('dotenv').config();
const { validate } = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');

// 1. Validate environment variables
validate();

// 2. Connect to MongoDB
connectDB();

// 3. Start server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`[INFO] Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`[ERROR] Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
