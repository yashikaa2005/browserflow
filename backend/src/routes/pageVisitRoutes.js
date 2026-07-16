const express = require('express');
const router = express.Router();
const pageVisitController = require('../controllers/pageVisitController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', pageVisitController.getPageVisits);
router.delete('/:id', pageVisitController.deletePageVisit);

module.exports = router;
