// backend/server/db.js
const mysql = require('mysql2/promise');
require('dotenv').config(); // ← חשוב! טוען את .env לפני השימוש במשתני סביבה

// עזור לעצמך עם ברירות מחדל ידידותיות לפיתוח לוקאלי
const host =
  process.env.TIDB_HOST ||
  (process.platform === 'win32' ? 'host.docker.internal' : '127.0.0.1');

const port = Number(process.env.TIDB_PORT || 4000);

const pool = mysql.createPool({
  host,
  port,
  user: process.env.TIDB_USER || 'root',
  password: process.env.TIDB_PASSWORD || '',
  database: process.env.TIDB_DB || 'appdb',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = { pool };
