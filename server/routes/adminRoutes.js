const router = require('express').Router();
const { authenticateAdmin } = require('../controllers/userController');
const {
  getAllOrders,
  updateOrderStatus,
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getAllUsers
} = require('../controllers/adminController');

router.use(authenticateAdmin); // Protect all routes below

// Orders
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Products
router.get('/products', getAllProducts);
router.post('/products', addProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Users
router.get('/users', getAllUsers);

module.exports = router;
