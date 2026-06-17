const db      = require('../config/db');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'shopzone_jwt_secret_2024';

// POST /api/users/register
exports.register = async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required' });
  }
  try {
    const hashed = await bcrypt.hash(password, 10);
    db.query(
      'INSERT INTO users (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashed, phone || null, address || null],
      (err, result) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Email already registered' });
          }
          return res.status(500).json({ success: false, message: 'Database error' });
        }
        const token = jwt.sign(
          { userId: result.insertId, email },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
        res.json({ success: true, message: 'Registration successful', token, name, email, userId: result.insertId });
      }
    );
  } catch (e) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/users/login
exports.login = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, rows) => {
    if (err)         return res.status(500).json({ success: false, message: 'Database error' });
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });

    const user  = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ success: true, message: 'Login successful', token, name: user.name, email: user.email, userId: user.id, role: user.role });
  });
};

// GET /api/users/profile  (requires auth)
exports.getProfile = (req, res) => {
  db.query(
    'SELECT id, name, email, phone, address, created_at FROM users WHERE id = ?',
    [req.userId],
    (err, rows) => {
      if (err)         return res.status(500).json({ success: false, message: 'Database error' });
      if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });
      res.json({ success: true, user: rows[0] });
    }
  );
};

// Middleware: authenticate JWT
exports.authenticate = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized — please login' });
  }
  try {
    const token   = auth.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId    = decoded.userId;
    req.userEmail = decoded.email;
    req.userRole  = decoded.role;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// Middleware: authenticate Admin
exports.authenticateAdmin = (req, res, next) => {
  exports.authenticate(req, res, () => {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden — Admin access required' });
    }
    next();
  });
};
