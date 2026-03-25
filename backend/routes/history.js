const express = require('express');
const router = express.Router();
const {
  getHistory,
  getChatById,
  deleteChat,
  clearHistory,
  getStats,
} = require('../controllers/historyController');
const { protect } = require('../middleware/auth');
const { validateChatId } = require('../middleware/validator');

// All routes are protected
router.use(protect);

router.get('/', getHistory);
router.get('/stats', getStats);
router.get('/:chatId', validateChatId, getChatById);
router.delete('/:chatId', validateChatId, deleteChat);
router.delete('/', clearHistory);

module.exports = router;
