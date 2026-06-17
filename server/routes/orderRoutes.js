const router = require('express').Router();
const { createOrder, getUserOrders, getOrderById } = require('../controllers/orderController');
const { authenticate } = require('../controllers/userController');

router.post('/',     authenticate, createOrder);
router.get('/my',    authenticate, getUserOrders);
router.get('/:id',   authenticate, getOrderById);

module.exports = router;
