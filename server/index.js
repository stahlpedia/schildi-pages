require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./db');
const apiRoutes = require('./routes/api');
const publicRoutes = require('./routes/public');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// API routes (protected)
app.use('/api', apiRoutes);

// Public routes (pages)
app.use('/', publicRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🐢 schildi-pages running on port ${PORT}`);
});
