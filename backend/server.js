const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Urban Link Flow API is running', version: '1.0.0', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/deliveries',require('./routes/deliveries'));
app.use('/api/routes',    require('./routes/routes'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/users',     require('./routes/analytics'));  // users endpoint in analytics

// 404
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.path} not found` }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   Urban Link Flow API — v1.0.0        ║
  ║   Running on http://localhost:${PORT}    ║
  ╚════════════════════════════════════════╝
  `);
});
