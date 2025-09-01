const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const protectedRoutes = require('./routes/protected'); // 👈 חדש
const logger = require('./logger');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// ראוטים
app.use('/api', authRoutes);
app.use('/api', protectedRoutes); // 👈 חדש

// ברירת מחדל
app.get('/', (req, res) => {
  res.send('Server is running...');
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  logger.info({ timestamp: new Date().toISOString(), action: 'server_start', port: PORT });
});
