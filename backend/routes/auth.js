// backend/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const { protect } = require('../middleware/auth');

const router = express.Router();

// -----------------------------------------------
// Helper: generate JWT
// -----------------------------------------------
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// -----------------------------------------------
// POST /api/auth/register
// Register a new Student or Staff account
// -----------------------------------------------
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('role').isIn(['Student', 'Staff']).withMessage('Role must be Student or Staff'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, role, room_number, phone, specialization } = req.body;

    try {
      // Check if email already exists
      const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length > 0) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      }

      // Validate role-specific fields
      if (role === 'Student' && !room_number) {
        return res.status(400).json({ success: false, message: 'Room number is required for students.' });
      }
      if (role === 'Staff' && !specialization) {
        return res.status(400).json({ success: false, message: 'Specialization is required for staff.' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert user
      const [result] = await db.query(
        'INSERT INTO users (name, email, password, role, room_number, phone, specialization) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, email, hashedPassword, role, room_number || null, phone || null, specialization || null]
      );

      const newUser = { id: result.insertId, name, email, role };
      const token = generateToken(newUser);

      res.status(201).json({
        success: true,
        message: 'Account created successfully!',
        token,
        user: newUser,
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
  }
);

// -----------------------------------------------
// POST /api/auth/login
// Login with email and password
// -----------------------------------------------
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // Find user by email
      const [rows] = await db.query('SELECT * FROM users WHERE email = ? AND is_active = TRUE', [email]);
      if (rows.length === 0) {
        return res.status(401).json({ success: false, message: 'No account found with that email.' });
      }

      const user = rows[0];

      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Incorrect password. Try again.' });
      }

      const token = generateToken(user);

      res.json({
        success: true,
        message: 'Login successful!',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          room_number: user.room_number,
          specialization: user.specialization,
        },
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
  }
);

// -----------------------------------------------
// GET /api/auth/me
// Get currently logged-in user's profile
// -----------------------------------------------
router.get('/me', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, room_number, phone, specialization, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error('Get me error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// PUT /api/auth/change-password
// Change password for logged-in user
// -----------------------------------------------
router.put('/change-password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Both current and new password are required.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
  }
  try {
    const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
