const express = require('express');
const axios = require('axios');
const router = express.Router();
const { getPool } = require('../db');
const { logger } = require('../logger');

// Product service URL (K8s internal service DNS)
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://product-service:3001';

// GET all orders
router.get('/', async (req, res) => {
  try {
    const db = getPool();
    const [orders] = await db.execute('SELECT * FROM orders ORDER BY created_at DESC');
    res.json({ success: true, data: orders });
  } catch (err) {
    logger.error('Failed to fetch orders', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
});

// GET single order with items
router.get('/:id', async (req, res) => {
  try {
    const db = getPool();
    const [orders] = await db.execute('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    const [items] = await db.execute('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);
    res.json({ success: true, data: { ...orders[0], items } });
  } catch (err) {
    logger.error('Failed to fetch order', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to fetch order' });
  }
});

// POST create order (inter-service call to product-service)
router.post('/', async (req, res) => {
  const { customer_name, customer_email, items } = req.body;
  
  if (!customer_name || !customer_email || !items || items.length === 0) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  const db = getPool();
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Verify products and calculate total via product-service
    let totalAmount = 0;
    const enrichedItems = [];

    for (const item of items) {
      // Call product service to get product details and verify stock
      const productRes = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/${item.product_id}`);
      const product = productRes.data.data;

      if (product.stock < item.quantity) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}`
        });
      }

      totalAmount += product.price * item.quantity;
      enrichedItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity: item.quantity,
        price: product.price
      });
    }

    // Create order
    const [orderResult] = await connection.execute(
      'INSERT INTO orders (customer_name, customer_email, total_amount, status) VALUES (?, ?, ?, ?)',
      [customer_name, customer_email, totalAmount, 'confirmed']
    );
    const orderId = orderResult.insertId;

    // Insert order items
    for (const item of enrichedItems) {
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.product_name, item.quantity, item.price]
      );

      // Deduct stock via product-service
      await axios.patch(`${PRODUCT_SERVICE_URL}/api/products/${item.product_id}/stock`, {
        quantity: item.quantity
      });
    }

    await connection.commit();

    logger.info('Order created', { orderId, totalAmount, customer: customer_email });
    res.status(201).json({
      success: true,
      data: { id: orderId, total_amount: totalAmount, status: 'confirmed', items: enrichedItems }
    });
  } catch (err) {
    await connection.rollback();
    logger.error('Failed to create order', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to create order' });
  } finally {
    connection.release();
  }
});

// PATCH update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Must be: ${validStatuses.join(', ')}` });
    }
    const db = getPool();
    await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: `Order status updated to ${status}` });
  } catch (err) {
    logger.error('Failed to update order status', { error: err.message });
    res.status(500).json({ success: false, error: 'Failed to update status' });
  }
});

module.exports = router;
