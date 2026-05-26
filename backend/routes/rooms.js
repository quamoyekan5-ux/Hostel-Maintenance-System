// backend/routes/rooms.js
const express = require('express');
const db = require('../config/db');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// -----------------------------------------------
// GET /api/rooms  — All authenticated users can view rooms
// -----------------------------------------------
router.get('/', protect, async (req, res) => {
  try {
    const [rooms] = await db.query(`
      SELECT r.*,
        (SELECT COUNT(*) FROM tickets t 
         JOIN rooms r2 ON t.room_id = r2.id 
         WHERE r2.id = r.id AND t.status != 'Resolved') AS open_tickets
      FROM rooms r
      ORDER BY r.wing, r.room_number
    `);
    res.json({ success: true, rooms });
  } catch (err) {
    console.error('Get rooms error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// GET /api/rooms/:id
// -----------------------------------------------
router.get('/:id', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Room not found.' });
    res.json({ success: true, room: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// POST /api/rooms  — Admin: add new room
// -----------------------------------------------
router.post('/', protect, authorise(['Admin']), async (req, res) => {
  const { room_number, wing, capacity, status } = req.body;
  if (!room_number || !wing || !capacity) {
    return res.status(400).json({ success: false, message: 'Room number, wing, and capacity are required.' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO rooms (room_number, wing, capacity, status) VALUES (?, ?, ?, ?)',
      [room_number, wing, capacity, status || 'Active']
    );
    res.status(201).json({ success: true, message: 'Room added.', roomId: result.insertId });
  } catch (err) {
    console.error('Create room error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// PUT /api/rooms/:id  — Admin: update room status
// -----------------------------------------------
router.put('/:id', protect, authorise(['Admin']), async (req, res) => {
  const { status, current_occupancy } = req.body;
  try {
    await db.query(
      'UPDATE rooms SET status = ?, current_occupancy = ? WHERE id = ?',
      [status, current_occupancy, req.params.id]
    );
    res.json({ success: true, message: 'Room updated.' });
  } catch (err) {
    console.error('Update room error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
