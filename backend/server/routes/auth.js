const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { pool } = require('../db');
const logger = require('../logger');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip;

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows || rows.length === 0) return res.status(401).json({ message: 'User not found' });

    const user = rows[0];
    if (!user.password) return res.status(500).json({ message: 'User password missing in DB' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    await pool.query('UPDATE users SET token = ? WHERE id = ?', [token, user.id]);

    logger.info(JSON.stringify({
      timestamp: new Date().toISOString(),
      userId: user.id,
      action: 'login',
      ip
    }));

    res.json({ token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ✅ Register endpoint
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip;
  if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length > 0) return res.status(400).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashed]);

    const token = jwt.sign({ id: result.insertId, email }, process.env.JWT_SECRET, { expiresIn: '1h' });

    await pool.query('UPDATE users SET token = ? WHERE id = ?', [token, result.insertId]);

    // ✅ structured log
    logger.info(JSON.stringify({
      timestamp: new Date().toISOString(),
      userId: result.insertId,
      action: 'register',
      ip
    }));

    res.json({ token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
