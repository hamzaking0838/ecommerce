const db = require('../config/db');

// GET /api/products?category=Electronics&search=laptop
exports.getAllProducts = (req, res) => {
  const { category, search } = req.query;
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (search) {
    sql += ' AND (name LIKE ? OR description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  sql += ' ORDER BY created_at DESC';

  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    res.json({ success: true, products: rows });
  });
};

// GET /api/products/categories
exports.getCategories = (req, res) => {
  db.query('SELECT DISTINCT category FROM products ORDER BY category', (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    const categories = ['All', ...rows.map(r => r.category)];
    res.json({ success: true, categories });
  });
};

// GET /api/products/:id
exports.getProductById = (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM products WHERE id = ?', [id], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    if (!rows.length) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product: rows[0] });
  });
};

// GET /api/products/:id/related
exports.getRelatedProducts = (req, res) => {
  const { id } = req.params;
  db.query('SELECT category FROM products WHERE id = ?', [id], (err, rows) => {
    if (err || !rows.length) return res.json({ success: true, products: [] });
    const category = rows[0].category;
    db.query(
      'SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4',
      [category, id],
      (err2, related) => {
        if (err2) return res.json({ success: true, products: [] });
        res.json({ success: true, products: related });
      }
    );
  });
};
