const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { errorHandler } = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');
const apiRoutes = require('./routes');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// General API rate limiting (skip routes that have their own specific limiters)
app.use('/api', (req, res, next) => {
  if (req.path.startsWith('/extension') || req.path.startsWith('/ai') || req.path.startsWith('/auth')) {
    return next();
  }
  return generalLimiter(req, res, next);
});

// Mount API routes
app.use('/api', apiRoutes);

// Global Error Handler (must be last)
app.use(errorHandler);

// Handle 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

module.exports = app;
