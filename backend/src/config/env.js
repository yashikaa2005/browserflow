/**
 * Validates required environment variables at startup.
 * Fails fast rather than failing silently at runtime.
 */
const required = ['MONGO_URI', 'JWT_SECRET', 'GEMINI_API_KEY','GEMINI_MODEL'];

const validate = () => {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[ERROR] Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
};

module.exports = { validate };
