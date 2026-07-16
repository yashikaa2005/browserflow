const express = require('express');
const router = express.Router();
const highlightController = require('../controllers/highlightController');
const { validate, schemas } = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', highlightController.getHighlights);
router.post('/', validate(schemas.createHighlight), highlightController.createHighlight);
router.delete('/:id', highlightController.deleteHighlight);

module.exports = router;
