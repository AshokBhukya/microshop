const express = require('express');
const router = express.Router();
const { getPool } = require('../db');
const { logger } = require('../logger');

// GET all products
router.get('/', async (req, res) => {
  try {
    const db = getPool();
    const [products] = await db.execute('SELECT * FROM products ORDER BY created_at DESC');
    res.json({ success: true, data: products });
  } catch (err) {
    logger.error('Failed to fetch products', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to fetch products' });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const db = getPool();
    const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (products.length === 0) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    res.json({ success: true, data: products[0] });
  } catch (err) {
    logger.error('Failed to fetch product', { error: err.message, id: req.params.id });
    res.status(500).json({ success: false, error: 'Failed to fetch product' });
  }
});

// POST create product
router.post('/', async (req, res) => {
  try {
    const { name, description, price, stock, image_url } = req.body;
    if (!name || !price) {
      return res.status(400).json({ success: false, error: 'Name and price are required' });
    }
    const db = getPool();
    const [result] = await db.execute(
      'INSERT INTO products (name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, description || '', price, stock || 0, image_url || '']
    );
    res.status(201).json({ success: true, data: { id: result.insertId, name, price } });
  } catch (err) {
    logger.error('Failed to create product', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to create product' });
  }
});

// PUT update product
router.put('/:id', async (req, res) => {
  try {
    const { name, description, price, stock, image_url } = req.body;
    const db = getPool();
    await db.execute(
      'UPDATE products SET name=?, description=?, price=?, stock=?, image_url=? WHERE id=?',
      [name, description, price, stock, image_url, req.params.id]
    );
    res.json({ success: true, message: 'Product updated' });
  } catch (err) {
    logger.error('Failed to update product', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to update product' });
  }
});

// DELETE product
router.delete('/:id', async (req, res) => {
  try {
    const db = getPool();
    await db.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    logger.error('Failed to delete product', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to delete product' });
  }
});

// PATCH update stock (used by order service)
router.patch('/:id/stock', async (req, res) => {
  try {
    const { quantity } = req.body;
    const db = getPool();
    const [result] = await db.execute(
      'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
      [quantity, req.params.id, quantity]
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ success: false, error: 'Insufficient stock' });
    }
    res.json({ success: true, message: 'Stock updated' });
  } catch (err) {
    logger.error('Failed to update stock', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to update stock' });
  }
});

module.exports = router;
