const pool = require('../config/db');

// Get all reviews for a specific product
const getProductReviews = async (req, res) => {
  const { productId } = req.params;
  try {
    const [reviews] = await pool.promise().query(
      `SELECT r.*, u.name as user_name 
       FROM reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.product_id = ? 
       ORDER BY r.created_at DESC`,
      [productId]
    );
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reviews' });
  }
};

// Add a new review
const addReview = async (req, res) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;
  const userId = req.user.userId;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Valid rating (1-5) is required' });
  }

  try {
    // Check if user already reviewed this product
    const [existing] = await pool.promise().query(
      'SELECT id FROM reviews WHERE product_id = ? AND user_id = ?',
      [productId, userId]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    await pool.promise().query(
      'INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [productId, userId, rating, comment]
    );
    
    res.status(201).json({ message: 'Review added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding review' });
  }
};

module.exports = { getProductReviews, addReview };
