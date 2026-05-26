// backend/routes/users.js
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// -----------------------------------------------
// GET /api/users  — Admin: get all users
// -----------------------------------------------
router.get('/', protect, authorise(['Admin']), async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, email, role, room_number, phone, specialization, is_active, created_at FROM users ORDER BY role, name'
    );
    res.json({ success: true, users });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// GET /api/users/staff  — Get all active staff (Admin + internal use)
// -----------------------------------------------
router.get('/staff', protect, authorise(['Admin']), async (req, res) => {
  try {
    const [staff] = await db.query(
      "SELECT id, name, email, specialization FROM users WHERE role = 'Staff' AND is_active = TRUE ORDER BY name"
    );
    res.json({ success: true, staff });
  } catch (err) {
    console.error('Get staff error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// GET /api/users/:id  — Get single user
// -----------------------------------------------
router.get('/:id', protect, async (req, res) => {
  // Students/Staff can only view their own profile
  if (req.user.role !== 'Admin' && req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, room_number, phone, specialization, is_active, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// PUT /api/users/:id  — Update user profile
// -----------------------------------------------
router.put('/:id', protect, async (req, res) => {
  if (req.user.role !== 'Admin' && req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  const { name, phone, room_number, specialization } = req.body;
  try {
    await db.query(
      'UPDATE users SET name = ?, phone = ?, room_number = ?, specialization = ? WHERE id = ?',
      [name, phone || null, room_number || null, specialization || null, req.params.id]
    );
    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// PUT /api/users/:id/toggle-active  — Admin: deactivate/reactivate a user
// -----------------------------------------------
router.put('/:id/toggle-active', protect, authorise(['Admin']), async (req, res) => {
  try {
    await db.query('UPDATE users SET is_active = NOT is_active WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User status updated.' });
  } catch (err) {
    console.error('Toggle active error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// DELETE /api/users/:id  — Admin only
// -----------------------------------------------
router.delete('/:id', protect, authorise(['Admin']), async (req, res) => {
  if (req.user.id === parseInt(req.params.id)) {
    return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
  }
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
