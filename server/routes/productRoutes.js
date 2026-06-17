const router = require('express').Router();
const { getAllProducts, getProductById, getCategories, getRelatedProducts } = require('../controllers/productController');

router.get('/categories', getCategories);
router.get('/', getAllProducts);
router.get('/:id/related', getRelatedProducts);
router.get('/:id', getProductById);

module.exports = router;
