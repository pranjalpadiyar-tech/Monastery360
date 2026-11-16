require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const monasteryRoutes = require('./routes/monastery.routes');
const archiveRoutes = require('./routes/archive.routes');
const festivalRoutes = require('./routes/festival.routes');
const chatRoutes = require('./routes/chat.routes');
const feedbackRoutes = require('./routes/feedback.routes');
const communityRoutes = require('./routes/community.routes');
const openApiRoutes = require('./routes/openApi.routes');

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Monastery360 Backend API',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/monasteries', monasteryRoutes);
app.use('/api/archive', archiveRoutes);
app.use('/api/festivals', festivalRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/openapi', openApiRoutes);

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('[API Error]:', err.stack || err.message);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
});

module.exports = app;
