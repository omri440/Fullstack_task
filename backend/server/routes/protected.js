const express = require('express');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

router.get('/profile', authenticateToken, (req, res) => {
  res.json({
    message: '🔒 This is protected data',
    user: req.user
  });
});

module.exports = router;
