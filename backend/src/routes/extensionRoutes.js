const express = require('express');
const router = express.Router();
const extensionController = require('../controllers/extensionController');
const { validate, schemas } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { extensionLimiter } = require('../middleware/rateLimiter');

router.use(protect); // Extension uses same JWT mechanism

router.post('/sync', extensionLimiter, validate(schemas.sync), extensionController.sync);
router.get('/active-journey', extensionController.getActiveJourney);

module.exports = router;
