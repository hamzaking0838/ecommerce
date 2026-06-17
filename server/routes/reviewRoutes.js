const router = require('express').Router();
const { getProductReviews, addReview } = require('../controllers/reviewController');
const { authenticate } = require('../controllers/userController');

// Review routes use /api/reviews
router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', authenticate, addReview);

module.exports = router;
