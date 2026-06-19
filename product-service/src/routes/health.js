const express = require('express');
const router = express.Router();
const { getPool } = require('../db');

// Liveness probe - is the process alive?
router.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'product-service', timestamp: new Date().toISOString() });
});

// Readiness probe - can it serve traffic?
router.get('/ready', async (req, res) => {
  try {
    const db = getPool();
    await db.execute('SELECT 1');
    res.json({ status: 'ready', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'not ready', database: 'disconnected', error: err.message });
  }
});

module.exports = router;
