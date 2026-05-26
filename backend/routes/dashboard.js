// backend/routes/dashboard.js
const express = require('express');
const db = require('../config/db');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// -----------------------------------------------
// GET /api/dashboard/stats
// Returns role-specific dashboard stats
// -----------------------------------------------
router.get('/stats', protect, async (req, res) => {
  try {
    if (req.user.role === 'Admin') {
      // Admin: full system overview
      const [[totals]] = await db.query(`
        SELECT
          COUNT(*) AS total_tickets,
          SUM(status = 'Pending') AS pending,
          SUM(status = 'In Progress') AS in_progress,
          SUM(status = 'Resolved') AS resolved,
          SUM(urgency = 'Urgent') AS urgent
        FROM tickets
      `);
      const [[roomStats]] = await db.query(`
        SELECT COUNT(*) AS total_rooms,
          SUM(status = 'Active') AS active_rooms,
          SUM(status = 'Maintenance') AS maintenance_rooms,
          SUM(current_occupancy) AS total_occupancy,
          SUM(capacity) AS total_capacity
        FROM rooms
      `);
      const [[staffStats]] = await db.query("SELECT COUNT(*) AS total_staff FROM users WHERE role = 'Staff' AND is_active = TRUE");
      const [[studentStats]] = await db.query("SELECT COUNT(*) AS total_students FROM users WHERE role = 'Student' AND is_active = TRUE");

      const [categoryBreakdown] = await db.query(`
        SELECT category, COUNT(*) AS count FROM tickets GROUP BY category ORDER BY count DESC
      `);
      const [recentTickets] = await db.query(`
        SELECT t.ticket_ref, t.category, t.status, t.urgency, t.created_at, u.name AS student_name, r.room_number
        FROM tickets t
        JOIN users u ON t.student_id = u.id
        JOIN rooms r ON t.room_id = r.id
        ORDER BY t.created_at DESC LIMIT 5
      `);

      return res.json({
        success: true,
        role: 'Admin',
        stats: { ...totals, ...roomStats, ...staffStats, ...studentStats },
        categoryBreakdown,
        recentTickets,
      });
    }

    if (req.user.role === 'Student') {
      const [[myStats]] = await db.query(`
        SELECT
          COUNT(*) AS total_tickets,
          SUM(status = 'Pending') AS pending,
          SUM(status = 'In Progress') AS in_progress,
          SUM(status = 'Resolved') AS resolved
        FROM tickets WHERE student_id = ?
      `, [req.user.id]);

      const [recentTickets] = await db.query(`
        SELECT t.ticket_ref, t.category, t.status, t.urgency, t.created_at, r.room_number
        FROM tickets t
        JOIN rooms r ON t.room_id = r.id
        WHERE t.student_id = ?
        ORDER BY t.created_at DESC LIMIT 4
      `, [req.user.id]);

      return res.json({ success: true, role: 'Student', stats: myStats, recentTickets });
    }

    if (req.user.role === 'Staff') {
      const [[myStats]] = await db.query(`
        SELECT
          COUNT(*) AS total_assigned,
          SUM(status = 'In Progress') AS in_progress,
          SUM(status = 'Resolved') AS completed
        FROM tickets WHERE assigned_to = ?
      `, [req.user.id]);

      const [myTasks] = await db.query(`
        SELECT t.id, t.ticket_ref, t.category, t.status, t.urgency, t.description, t.created_at, r.room_number
        FROM tickets t
        JOIN rooms r ON t.room_id = r.id
        WHERE t.assigned_to = ? AND t.status != 'Resolved'
        ORDER BY t.urgency DESC, t.created_at ASC LIMIT 5
      `, [req.user.id]);

      return res.json({ success: true, role: 'Staff', stats: myStats, myTasks });
    }
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
