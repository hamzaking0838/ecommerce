require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

// ── Create DB connection (without database selected first, to create it) ──
const rawConn = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || ''
});

const DB_NAME = process.env.DB_NAME || 'ecommerce_db';

const productRoutes = require('./routes/productRoutes');
const userRoutes    = require('./routes/userRoutes');
const orderRoutes   = require('./routes/orderRoutes');
const adminRoutes   = require('./routes/adminRoutes');
const reviewRoutes  = require('./routes/reviewRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/products', productRoutes);
app.use('/api/users',    userRoutes);
app.use('/api/orders',   orderRoutes);
app.use('/api/admin',    adminRoutes);
app.use('/api/reviews',  reviewRoutes);
app.use('/api/chatbot',  chatbotRoutes);

// ── Database initialisation ──────────────────────────────────────────────────
function initDB() {
  // 1. Create database if not exists
  rawConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``, (err) => {
    if (err) { console.error('❌ Could not create database:', err.message); return; }

    rawConn.query(`USE \`${DB_NAME}\``, (err) => {
      if (err) { console.error('❌ Could not USE database:', err.message); return; }

      const tables = [
        `CREATE TABLE IF NOT EXISTS users (
          id          INT AUTO_INCREMENT PRIMARY KEY,
          name        VARCHAR(100) NOT NULL,
          email       VARCHAR(100) UNIQUE NOT NULL,
          password    VARCHAR(255) NOT NULL,
          phone       VARCHAR(20),
          address     TEXT,
          created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS products (
          id            INT AUTO_INCREMENT PRIMARY KEY,
          name          VARCHAR(200) NOT NULL,
          description   TEXT,
          price         DECIMAL(10,2) NOT NULL,
          category      VARCHAR(100),
          stock         INT DEFAULT 0,
          image_url     VARCHAR(500),
          rating        DECIMAL(3,1) DEFAULT 4.0,
          created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS orders (
          id               INT AUTO_INCREMENT PRIMARY KEY,
          user_id          INT NOT NULL,
          total_amount     DECIMAL(10,2) NOT NULL,
          status           ENUM('Pending','Processing','Shipped','Delivered','Cancelled') DEFAULT 'Pending',
          shipping_address TEXT,
          created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )`,
        `CREATE TABLE IF NOT EXISTS order_items (
          id              INT AUTO_INCREMENT PRIMARY KEY,
          order_id        INT NOT NULL,
          product_id      INT NOT NULL,
          quantity        INT NOT NULL,
          price_at_order  DECIMAL(10,2) NOT NULL,
          FOREIGN KEY (order_id)   REFERENCES orders(id),
          FOREIGN KEY (product_id) REFERENCES products(id)
        )`,
        `CREATE TABLE IF NOT EXISTS reviews (
          id          INT AUTO_INCREMENT PRIMARY KEY,
          product_id  INT NOT NULL,
          user_id     INT NOT NULL,
          rating      INT NOT NULL,
          comment     TEXT,
          created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (product_id) REFERENCES products(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )`
      ];

      let idx = 0;
      function runNext() {
        if (idx >= tables.length) { 
          createDefaultAdmin();
          seedProducts(); 
          return; 
        }
        rawConn.query(tables[idx], (err) => {
          if (err) console.error('Table creation error:', err.message);
          idx++;
          runNext();
        });
      }
      runNext();
    });
  });
}

const bcrypt = require('bcryptjs');
function createDefaultAdmin() {
  rawConn.query('SELECT id FROM users WHERE email = ?', ['admin@shopzone.com'], async (err, rows) => {
    if (!err && rows.length === 0) {
      const hashed = await bcrypt.hash('admin123', 10);
      rawConn.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Super Admin', 'admin@shopzone.com', hashed, 'admin']
      );
    }
  });
}

function seedProducts() {
  rawConn.query('SELECT COUNT(*) AS cnt FROM products', (err, rows) => {
    if (err || rows[0].cnt > 0) {
      rawConn.end();
      return;
    }

    const products = [
      ['Wireless Noise-Cancelling Headphones', 'Premium sound quality with 30-hour battery life, active noise cancellation and crystal-clear call quality. Foldable design for easy portability.', 89.99, 'Electronics', 50, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', 4.8],
      ['Pro Laptop 15"', 'Ultra-thin laptop with Intel i7 12th Gen, 16GB RAM, 512GB SSD and a stunning 4K OLED display. Perfect for work and creativity.', 1299.99, 'Electronics', 20, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80', 4.9],
      ['Smart Watch Series X', 'Track fitness, receive notifications, monitor heart rate and sleep. Built-in GPS and 5-day battery life.', 249.99, 'Electronics', 35, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80', 4.7],
      ['Wireless Gaming Mouse', 'Ergonomic wireless gaming mouse with 16000 DPI optical sensor, RGB lighting and 70-hour battery.', 79.99, 'Electronics', 45, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80', 4.7],
      ['Classic Leather Jacket', 'Genuine full-grain leather jacket with a timeless biker design. Durable YKK zippers and quilted lining.', 149.99, 'Clothing', 40, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80', 4.6],
      ['Premium Cotton T-Shirt', 'Ultra-soft 100% organic cotton t-shirt. Breathable, pre-shrunk and available in 12 colors.', 29.99, 'Clothing', 100, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80', 4.5],
      ['Running Shoes Pro', 'Lightweight responsive foam midsole, breathable mesh upper and durable rubber outsole for all-day comfort.', 119.99, 'Sports', 30, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80', 4.8],
      ['Premium Yoga Mat', 'Non-slip, eco-friendly TPE yoga mat with alignment lines, 6mm cushioning and carrying strap.', 59.99, 'Sports', 55, 'https://images.unsplash.com/photo-1601925228078-9a5ffba5a6fd?w=500&q=80', 4.8],
      ['JavaScript: The Complete Guide', 'Master modern JavaScript from zero to hero. Covers ES6+, async/await, DOM manipulation and Node.js.', 39.99, 'Books', 60, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80', 4.9],
      ['The Art of Clean Code', 'Write maintainable, efficient and readable code using proven best practices and design patterns.', 34.99, 'Books', 45, 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500&q=80', 4.7],
      ['Modern LED Desk Lamp', 'Touch-control LED desk lamp with 5 brightness levels, warm/cool light modes and built-in USB charging port.', 49.99, 'Home', 30, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&q=80', 4.5],
      ['Ceramic Coffee Mug Set', 'Set of 4 premium double-walled ceramic mugs with minimalist design. Keeps drinks hot for 2 hours. Dishwasher safe.', 34.99, 'Home', 70, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&q=80', 4.6]
    ];

    const sql = 'INSERT INTO products (name, description, price, category, stock, image_url, rating) VALUES ?';
    rawConn.query(sql, [products], (err) => {
      if (err) console.error('❌ Seed error:', err.message);
      else console.log('✅ 12 sample products seeded successfully!');
      
      // Close the connection properly to avoid ECONNRESET
      rawConn.end();
    });
  });
}

// ── Start server ─────────────────────────────────────────────────────────────
initDB();

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 ShopZone server running at http://localhost:${PORT}`);
  console.log(`📦 API available at http://localhost:${PORT}/api`);
});
