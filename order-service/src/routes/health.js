const express = require('express');
const router = express.Router();
const { getPool } = require('../db');

router.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'order-service', timestamp: new Date().toISOString() });
});

router.get('/ready', async (req, res) => {
  try {
    const db = getPool();
    await db.execute('SELECT 1');
    res.json({ status: 'ready', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'not ready', database: 'disconnected' });
  }
});

module.exports = router;
