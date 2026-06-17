const db = require('../config/db');

// GET /api/admin/orders
exports.getAllOrders = (req, res) => {
  const sql = `
    SELECT
      o.id,
      o.total_amount,
      o.status,
      o.shipping_address,
      o.created_at,
      u.name as customer_name,
      u.email as customer_email,
      COUNT(oi.id) AS item_count
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    res.json({ success: true, orders: rows });
  });
};

// PUT /api/admin/orders/:id/status
exports.updateOrderStatus = (req, res) => {
  const { status } = req.body;
  const { id } = req.params;
  const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Order status updated successfully' });
  });
};

// GET /api/admin/products
exports.getAllProducts = (req, res) => {
  db.query('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    res.json({ success: true, products: rows });
  });
};

// POST /api/admin/products
exports.addProduct = (req, res) => {
  const { name, description, price, category, stock, image_url } = req.body;
  const sql = 'INSERT INTO products (name, description, price, category, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [name, description, price, category, stock, image_url || ''], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    res.json({ success: true, message: 'Product added successfully', id: result.insertId });
  });
};

// PUT /api/admin/products/:id
exports.updateProduct = (req, res) => {
  const { name, description, price, category, stock, image_url } = req.body;
  const { id } = req.params;
  const sql = 'UPDATE products SET name=?, description=?, price=?, category=?, stock=?, image_url=? WHERE id=?';
  db.query(sql, [name, description, price, category, stock, image_url || '', id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    res.json({ success: true, message: 'Product updated successfully' });
  });
};

// DELETE /api/admin/products/:id
exports.deleteProduct = (req, res) => {
  const { id } = req.params;
  // Make sure we delete associated order items or just don't allow delete if ordered
  db.query('DELETE FROM products WHERE id = ?', [id], (err, result) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(400).json({ success: false, message: 'Cannot delete product because it has been ordered.' });
      }
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, message: 'Product deleted successfully' });
  });
};

// GET /api/admin/users
exports.getAllUsers = (req, res) => {
  db.query('SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    res.json({ success: true, users: rows });
  });
};
