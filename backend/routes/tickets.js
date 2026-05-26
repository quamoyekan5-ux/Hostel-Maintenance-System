// backend/routes/tickets.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// Helper: generate ticket reference e.g. TKT-007
const generateTicketRef = async () => {
  const [rows] = await db.query('SELECT COUNT(*) AS count FROM tickets');
  const count = rows[0].count + 1;
  return `TKT-${String(count).padStart(3, '0')}`;
};

// -----------------------------------------------
// GET /api/tickets
// Student: their own tickets only
// Staff: tickets assigned to them
// Admin: all tickets
// -----------------------------------------------
router.get('/', protect, async (req, res) => {
  try {
    let query = `
      SELECT t.*, 
        u.name AS student_name, u.email AS student_email,
        r.room_number, r.wing,
        s.name AS assigned_staff_name
      FROM tickets t
      JOIN users u ON t.student_id = u.id
      JOIN rooms r ON t.room_id = r.id
      LEFT JOIN users s ON t.assigned_to = s.id
    `;
    const params = [];

    if (req.user.role === 'Student') {
      query += ' WHERE t.student_id = ?';
      params.push(req.user.id);
    } else if (req.user.role === 'Staff') {
      query += ' WHERE t.assigned_to = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY t.created_at DESC';

    const [tickets] = await db.query(query, params);
    res.json({ success: true, tickets });
  } catch (err) {
    console.error('Get tickets error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// GET /api/tickets/:id  — single ticket detail
// -----------------------------------------------
router.get('/:id', protect, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.*, u.name AS student_name, r.room_number, s.name AS assigned_staff_name
      FROM tickets t
      JOIN users u ON t.student_id = u.id
      JOIN rooms r ON t.room_id = r.id
      LEFT JOIN users s ON t.assigned_to = s.id
      WHERE t.id = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    const ticket = rows[0];

    // Students can only see their own tickets
    if (req.user.role === 'Student' && ticket.student_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, ticket });
  } catch (err) {
    console.error('Get ticket error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// POST /api/tickets  — Student submits new ticket
// -----------------------------------------------
router.post(
  '/',
  protect,
  authorise(['Student']),
  [
    body('room_id').notEmpty().withMessage('Room is required'),
    body('category').isIn(['Plumbing','Electrical','HVAC','Furniture','Cleaning','Internet/IT','Other']).withMessage('Invalid category'),
    body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
    body('urgency').isIn(['Low','Medium','Urgent']).withMessage('Invalid urgency level'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { room_id, category, description, urgency } = req.body;

    try {
      const ticketRef = await generateTicketRef();
      const [result] = await db.query(
        'INSERT INTO tickets (ticket_ref, student_id, room_id, category, description, urgency) VALUES (?, ?, ?, ?, ?, ?)',
        [ticketRef, req.user.id, room_id, category, description, urgency]
      );
      res.status(201).json({
        success: true,
        message: `Request submitted! Your ticket ID is ${ticketRef}`,
        ticket: { id: result.insertId, ticket_ref: ticketRef, status: 'Pending' },
      });
    } catch (err) {
      console.error('Create ticket error:', err);
      res.status(500).json({ success: false, message: 'Server error.' });
    }
  }
);

// -----------------------------------------------
// PUT /api/tickets/:id/assign  — Admin assigns ticket to staff
// -----------------------------------------------
router.put('/:id/assign', protect, authorise(['Admin']), async (req, res) => {
  const { assigned_to, scheduled_date } = req.body;
  if (!assigned_to) return res.status(400).json({ success: false, message: 'Staff member is required.' });

  try {
    // Verify the staff exists
    const [staff] = await db.query("SELECT id, name FROM users WHERE id = ? AND role = 'Staff'", [assigned_to]);
    if (staff.length === 0) return res.status(404).json({ success: false, message: 'Staff member not found.' });

    await db.query(
      "UPDATE tickets SET assigned_to = ?, scheduled_date = ?, status = 'In Progress' WHERE id = ?",
      [assigned_to, scheduled_date || null, req.params.id]
    );

    res.json({ success: true, message: `Ticket assigned to ${staff[0].name} successfully.` });
  } catch (err) {
    console.error('Assign ticket error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// PUT /api/tickets/:id/status  — Staff updates ticket status
// -----------------------------------------------
router.put('/:id/status', protect, authorise(['Staff', 'Admin']), async (req, res) => {
  const { status, completion_notes } = req.body;
  if (!['In Progress', 'Resolved'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status.' });
  }

  try {
    const resolvedAt = status === 'Resolved' ? new Date() : null;
    await db.query(
      'UPDATE tickets SET status = ?, completion_notes = ?, resolved_at = ? WHERE id = ?',
      [status, completion_notes || null, resolvedAt, req.params.id]
    );
    res.json({ success: true, message: `Ticket marked as ${status}.` });
  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// DELETE /api/tickets/:id  — Admin only
// -----------------------------------------------
router.delete('/:id', protect, authorise(['Admin']), async (req, res) => {
  try {
    await db.query('DELETE FROM tickets WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Ticket deleted.' });
  } catch (err) {
    console.error('Delete ticket error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
