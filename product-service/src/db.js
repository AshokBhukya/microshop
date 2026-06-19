const mysql = require('mysql2/promise');
const { logger } = require('./logger');

let pool = null;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'microshop',
      password: process.env.DB_PASSWORD || 'microshop123',
      database: process.env.DB_NAME || 'microshop',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    logger.info('MySQL connection pool created');
  }
  return pool;
}

async function initDB() {
  const db = getPool();
  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      price DECIMAL(10,2) NOT NULL,
      stock INT DEFAULT 0,
      image_url VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  
  // Seed sample data if empty
  const [rows] = await db.execute('SELECT COUNT(*) as count FROM products');
  if (rows[0].count === 0) {
    await db.execute(`
      INSERT INTO products (name, description, price, stock, image_url) VALUES
      ('Wireless Headphones', 'Noise cancelling Bluetooth headphones', 2999.00, 50, '/images/headphones.jpg'),
      ('Smart Watch', 'Fitness tracker with heart rate monitor', 4999.00, 30, '/images/watch.jpg'),
      ('USB-C Hub', '7-in-1 USB-C multiport adapter', 1499.00, 100, '/images/hub.jpg'),
      ('Mechanical Keyboard', 'RGB backlit mechanical keyboard', 3499.00, 25, '/images/keyboard.jpg'),
      ('Portable Speaker', 'Waterproof Bluetooth speaker', 1999.00, 40, '/images/speaker.jpg')
    `);
    logger.info('Seeded sample products');
  }
}

module.exports = { getPool, initDB };
