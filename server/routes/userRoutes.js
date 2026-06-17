const router = require('express').Router();
const { register, login, getProfile, authenticate } = require('../controllers/userController');

router.post('/register', register);
router.post('/login',    login);
router.get('/profile',   authenticate, getProfile);

module.exports = router;
