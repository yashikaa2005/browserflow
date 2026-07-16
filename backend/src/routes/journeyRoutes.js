const express = require('express');
const router = express.Router();
const journeyController = require('../controllers/journeyController');
const { validate, schemas } = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect); // All journey routes require auth

router.get('/', journeyController.listJourneys);
router.post('/', validate(schemas.createJourney), journeyController.createJourney);

router.get('/:id', journeyController.getJourney);
router.put('/:id', validate(schemas.updateJourney), journeyController.updateJourney);
router.delete('/:id', journeyController.deleteJourney);

router.patch('/:id/status', validate(schemas.updateStatus), journeyController.updateStatus);

router.get('/:id/pages', journeyController.getTimeline);
router.get('/:id/sessions', journeyController.getSessions);
router.get('/:id/analytics', journeyController.getAnalytics);

module.exports = router;
