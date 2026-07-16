const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const { validate, schemas } = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', noteController.getNotes);
router.post('/', validate(schemas.createNote), noteController.createNote);
router.put('/:id', validate(schemas.updateNote), noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

module.exports = router;
