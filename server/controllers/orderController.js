const db = require('../config/db');

// POST /api/orders  (auth required)
exports.createOrder = (req, res) => {
  const { items, shipping_address } = req.body;
  const userId = req.userId;

  if (!items || !items.length) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }
  if (!shipping_address || !shipping_address.trim()) {
    return res.status(400).json({ success: false, message: 'Shipping address is required' });
  }

  const productIds = items.map(i => i.product_id);
  db.query('SELECT id, price, stock, name FROM products WHERE id IN (?)', [productIds], (err, products) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = products.find(p => p.id === item.product_id);
      if (!product) {
        return res.status(400).json({ success: false, message: `Product not found: ${item.product_id}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for "${product.name}"` });
      }
      total += parseFloat(product.price) * item.quantity;
      orderItems.push([item.product_id, item.quantity, product.price]);
    }

    // Insert order
    db.query(
      'INSERT INTO orders (user_id, total_amount, shipping_address) VALUES (?, ?, ?)',
      [userId, total.toFixed(2), shipping_address.trim()],
      (err, result) => {
        if (err) return res.status(500).json({ success: false, message: 'Database error' });

        const orderId = result.insertId;
        const itemValues = orderItems.map(([pid, qty, price]) => [orderId, pid, qty, price]);

        db.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price_at_order) VALUES ?',
          [itemValues],
          (err) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error inserting items' });

            // Decrement stock
            for (const item of items) {
              db.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
            }

            res.json({
              success: true,
              message: 'Order placed successfully! 🎉',
              order_id: orderId,
              total: parseFloat(total.toFixed(2))
            });
          }
        );
      }
    );
  });
};

// GET /api/orders/my  (auth required)
exports.getUserOrders = (req, res) => {
  const sql = `
    SELECT
      o.id,
      o.total_amount,
      o.status,
      o.shipping_address,
      o.created_at,
      COUNT(oi.id) AS item_count
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = ?
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `;
  db.query(sql, [req.userId], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Database error' });
    res.json({ success: true, orders: rows });
  });
};

// GET /api/orders/:id  (auth required)
exports.getOrderById = (req, res) => {
  const { id } = req.params;
  db.query(
    'SELECT * FROM orders WHERE id = ? AND user_id = ?',
    [id, req.userId],
    (err, rows) => {
      if (err)         return res.status(500).json({ success: false, message: 'Database error' });
      if (!rows.length) return res.status(404).json({ success: false, message: 'Order not found' });

      const order = rows[0];
      db.query(
        `SELECT oi.quantity, oi.price_at_order, p.id AS product_id, p.name, p.image_url
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?`,
        [id],
        (err, items) => {
          if (err) return res.status(500).json({ success: false, message: 'Database error' });
          res.json({ success: true, order: { ...order, items } });
        }
      );
    }
  );
};
