const express = require('express');
const cors = require('cors');
const { logger } = require('./logger');
const { metricsMiddleware, metricsEndpoint } = require('./metrics');
const orderRoutes = require('./routes/orders');
const healthRoutes = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());
app.use(metricsMiddleware);

app.use('/api/orders', orderRoutes);
app.use('/api/health', healthRoutes);
app.get('/metrics', metricsEndpoint);

app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`, { stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Order service running on port ${PORT}`);
  });
}

module.exports = app;
