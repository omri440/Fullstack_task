// generate-init-sql.js
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

const email = 'admin@example.com';
const plainPassword = 'password123';

(async () => {
  try {
    // Connect to TiDB without specifying a database
    const conn = await mysql.createConnection({
      host: 'tidb',
      port: 4000,
      user: 'root'
    });

    // 1. Create database if it doesn't exist
    await conn.query(`CREATE DATABASE IF NOT EXISTS appdb`);
    await conn.query(`USE appdb`);

    // 2. Create users table if not exists
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        token TEXT
      )
    `);

    // 3. Hash the password
    const hash = await bcrypt.hash(plainPassword, 10);

    // 4. Insert admin user (ignore if already exists)
    await conn.query(`
      INSERT IGNORE INTO users (email, password)
      VALUES (?, ?)
    `, [email, hash]);

    console.log('✅ Database initialized with hashed admin password');
    await conn.end();
  } catch (err) {
    console.error('❌ Init error:', err);
    process.exit(1);
  }
})();
