// backend/routes/assets.js
const express = require('express');
const db = require('../config/db');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// Helper: generate asset reference
const generateAssetRef = async () => {
  const [rows] = await db.query('SELECT COUNT(*) AS count FROM assets');
  return `AST-${String(rows[0].count + 1).padStart(3, '0')}`;
};

// -----------------------------------------------
// GET /api/assets  — Admin and Staff can view
// -----------------------------------------------
router.get('/', protect, authorise(['Admin', 'Staff']), async (req, res) => {
  try {
    const [assets] = await db.query(`
      SELECT a.*, r.room_number
      FROM assets a
      LEFT JOIN rooms r ON a.room_id = r.id
      ORDER BY a.category, a.name
    `);
    res.json({ success: true, assets });
  } catch (err) {
    console.error('Get assets error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// POST /api/assets  — Admin: add new asset
// -----------------------------------------------
router.post('/', protect, authorise(['Admin']), async (req, res) => {
  const { name, category, room_id, last_maintenance_date, status } = req.body;
  if (!name || !category) {
    return res.status(400).json({ success: false, message: 'Asset name and category are required.' });
  }
  try {
    const assetRef = await generateAssetRef();
    const [result] = await db.query(
      'INSERT INTO assets (asset_ref, name, category, room_id, last_maintenance_date, status) VALUES (?, ?, ?, ?, ?, ?)',
      [assetRef, name, category, room_id || null, last_maintenance_date || null, status || 'Good']
    );
    res.status(201).json({
      success: true,
      message: 'Asset added successfully.',
      asset: { id: result.insertId, asset_ref: assetRef },
    });
  } catch (err) {
    console.error('Create asset error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// PUT /api/assets/:id  — Admin: update asset
// -----------------------------------------------
router.put('/:id', protect, authorise(['Admin']), async (req, res) => {
  const { name, category, room_id, last_maintenance_date, status } = req.body;
  try {
    await db.query(
      'UPDATE assets SET name = ?, category = ?, room_id = ?, last_maintenance_date = ?, status = ? WHERE id = ?',
      [name, category, room_id || null, last_maintenance_date || null, status, req.params.id]
    );
    res.json({ success: true, message: 'Asset updated.' });
  } catch (err) {
    console.error('Update asset error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// -----------------------------------------------
// DELETE /api/assets/:id  — Admin only
// -----------------------------------------------
router.delete('/:id', protect, authorise(['Admin']), async (req, res) => {
  try {
    await db.query('DELETE FROM assets WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Asset deleted.' });
  } catch (err) {
    console.error('Delete asset error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
