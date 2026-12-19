const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

let db;
try { db = require('../config/db'); } catch(e) {}

// Demo users for fallback (no DB)
const demoUsers = [
  { id:1, name:'Admin Authority',  email:'admin@miralink.example.test',           password:'$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p4UPi8HiMFkKsY3EAe8W2W', role:'admin',       zone:'All Zones' },
  { id:2, name:'Rajesh Kumar',     email:'supplier@rajeshexports.example.test',       password:'$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p4UPi8HiMFkKsY3EAe8W2W', role:'supplier',    zone:'Mira Road' },
  { id:3, name:'Vikram Nair',      email:'transporter@vikramlogistics.example.test',  password:'$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p4UPi8HiMFkKsY3EAe8W2W', role:'transporter', zone:'Mira Road' },
  { id:4, name:'Amit Shah',        email:'retailer@amitshahprovisions.example.test',  password:'$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p4UPi8HiMFkKsY3EAe8W2W', role:'retailer',    zone:'Mira Road East' },
];
// All demo passwords = "password123"

const signToken = (user) => jwt.sign(
  { id: user.id, email: user.email, role: user.role, name: user.name, zone: user.zone },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN }
);

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { email, password } = req.body;

  try {
    let user = null;

    if (db) {
      const [rows] = await db.execute('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
      if (rows.length > 0) user = rows[0];
    } else {
      user = demoUsers.find(u => u.email === email);
    }

    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = signToken(user);
    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, zone: user.zone }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// POST /api/auth/register
router.post('/register', [
  body('name').notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  body('role').isIn(['supplier','transporter','retailer']).withMessage('Invalid role'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { name, email, password, role, zone, phone } = req.body;

  try {
    if (db) {
      const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length > 0) return res.status(409).json({ success: false, message: 'Email already registered' });

      const hashed = await bcrypt.hash(password, 10);
      const [result] = await db.execute(
        'INSERT INTO users (name, email, password, role, zone, phone) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, hashed, role, zone || '', phone || '']
      );
      const newUser = { id: result.insertId, name, email, role, zone };
      res.status(201).json({ success: true, token: signToken(newUser), user: newUser });
    } else {
      res.status(201).json({ success: true, message: 'Demo mode — registration simulated', user: { name, email, role } });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
