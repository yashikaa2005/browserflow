const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(protect);
router.use(aiLimiter); // Apply strict AI rate limit to all routes here

router.post('/journey-summary/:journeyId', aiController.getJourneySummary);
router.post('/stuck-check/:journeyId', aiController.getStuckStatus);

module.exports = router;
