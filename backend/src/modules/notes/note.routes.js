const express = require('express');
const router = express.Router();
const NoteController = require('./note.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', NoteController.getAll);
router.get('/reminders', NoteController.getReminders);
router.post('/', NoteController.create);
router.put('/:id', NoteController.update);
router.patch('/:id/toggle', NoteController.toggle);
router.delete('/:id', NoteController.delete);

module.exports = router;
