const express = require('express');
const cors = require('cors');
const { logger } = require('./logger');
const { metricsMiddleware, metricsEndpoint } = require('./metrics');
const productRoutes = require('./routes/products');
const healthRoutes = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(metricsMiddleware);

// Routes
app.use('/api/products', productRoutes);
app.use('/api/health', healthRoutes);
app.get('/metrics', metricsEndpoint);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`, { stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Product service running on port ${PORT}`);
  });
}

module.exports = app;
