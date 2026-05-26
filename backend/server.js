// backend/server.js
// =============================================
// HostelFix - Main Server Entry Point
// =============================================
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// =============================================
// MIDDLEWARE
// =============================================
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://127.0.0.1:5500',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =============================================
// ROUTES
// =============================================
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/tickets',    require('./routes/tickets'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/rooms',      require('./routes/rooms'));
app.use('/api/assets',     require('./routes/assets'));
app.use('/api/checklists', require('./routes/checklists'));
app.use('/api/dashboard',  require('./routes/dashboard'));

// =============================================
// HEALTH CHECK
// =============================================
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🏠 HostelFix API is running',
    version: '1.0.0',
    endpoints: {
      auth:       '/api/auth',
      tickets:    '/api/tickets',
      users:      '/api/users',
      rooms:      '/api/rooms',
      assets:     '/api/assets',
      checklists: '/api/checklists',
      dashboard:  '/api/dashboard',
    },
  });
});

// =============================================
// 404 HANDLER
// =============================================
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` });
});

// =============================================
// GLOBAL ERROR HANDLER
// =============================================
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
});

// =============================================
// START SERVER
// =============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀  HostelFix API running on http://localhost:${PORT}`);
  console.log(`📌  Environment: ${process.env.NODE_ENV || 'development'}\n`);
});
