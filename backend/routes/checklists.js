// backend/routes/checklists.js
const express = require('express');
const db = require('../config/db');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// Default checklist templates
const defaultTasks = {
  'Room Cleaning': [
    'Sweep and mop floor',
    'Wipe down surfaces and furniture',
    'Change bed linen',
    'Empty dustbin',
    'Check for maintenance issues',
  ],
  'Bathroom': [
    'Scrub toilet bowl and seat',
    'Clean sink and mirror',
    'Mop floor with disinfectant',
    'Refill soap dispensers',
    'Remove hair from drain',
  ],
};

// -----------------------------------------------
// GET /api/checklists/today  — Staff: get today's checklist (auto-creates if missing)
// -----------------------------------------------
router.get('/today', protect, authorise(['Staff']), async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  try {
    let [items] = await db.query(
      'SELECT * FROM checklists WHERE staff_id = ? AND checklist_date = ? ORDER BY checklist_type, id',
      [req.user.id, today]
    );

    // Auto-create default checklist for today if none exists
    if (items.length === 0) {
      const inserts = [];
      for (const [type, tasks] of Object.entries(defaultTasks)) {
        for (const task of tasks) {
          inserts.push([req.user.id, type, task, today]);
        }
      }
      await db.query(
        'INSERT INTO checklists (staff_id, checklist_type, task_label, checklist_date) VALUES ?',
        [inserts]
      );
      [items] = await db.query(
        'SELECT * FROM checklists WHERE staff_id = ? AND checklist_date = ? ORDER BY checklist_type, id',
        [req.user.id, today]
      );
    }

    res.json({ success: true, checklist: items, date: today });
  } catch (err) {
    console.error('Get checklist error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// PUT /api/checklists/:id/toggle  — Staff: toggle a task done/undone
// -----------------------------------------------
router.put('/:id/toggle', protect, authorise(['Staff']), async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM checklists WHERE id = ? AND staff_id = ?', [req.params.id, req.user.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Task not found.' });

    const newDone = !rows[0].is_done;
    const doneAt = newDone ? new Date() : null;

    await db.query('UPDATE checklists SET is_done = ?, done_at = ? WHERE id = ?', [newDone, doneAt, req.params.id]);
    res.json({ success: true, is_done: newDone, message: newDone ? 'Task marked complete.' : 'Task marked incomplete.' });
  } catch (err) {
    console.error('Toggle checklist error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// GET /api/checklists/history  — Admin: view all staff checklist history
// -----------------------------------------------
router.get('/history', protect, authorise(['Admin']), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, u.name AS staff_name
      FROM checklists c
      JOIN users u ON c.staff_id = u.id
      ORDER BY c.checklist_date DESC, u.name
      LIMIT 200
    `);
    res.json({ success: true, history: rows });
  } catch (err) {
    console.error('Get checklist history error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
