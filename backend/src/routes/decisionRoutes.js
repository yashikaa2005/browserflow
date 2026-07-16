const express = require('express');
const router = express.Router();
const decisionController = require('../controllers/decisionController');
const { validate, schemas } = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/:journeyId', decisionController.getDecision);
router.post('/:journeyId', validate(schemas.createDecision), decisionController.createDecision);
router.put('/:journeyId', validate(schemas.createDecision), decisionController.updateDecision);

module.exports = router;
