const rateLimit = require('express-rate-limit');

/**
 * Auth routes: strict (10 requests per 15 minutes per IP)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again in 15 minutes.',
  },
});

/**
 * Extension sync: generous (120 requests per minute per IP)
 * Extension batches many page visits into a single request, but can fire frequently.
 */
const extensionLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Extension sync rate limit exceeded.',
  },
});

/**
 * AI routes: very strict (5 requests per minute per IP)
 * Gemini API is expensive; protect it aggressively.
 */
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI request limit reached. Please wait before trying again.',
  },
});

/**
 * General API: standard (60 requests per minute per IP)
 */
const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please slow down.',
  },
});

module.exports = { authLimiter, extensionLimiter, aiLimiter, generalLimiter };
