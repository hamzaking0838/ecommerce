const router = require('express').Router();
const { processMessage } = require('../controllers/chatbotController');

// POST /api/chatbot
router.post('/', processMessage);

module.exports = router;
