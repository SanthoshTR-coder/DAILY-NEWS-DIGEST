// Load environment variables first so any required modules can use them during initialization
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const newsRoutes = require('./routes/news');
const topicRoutes = require('./routes/topics');
const emailRoutes = require('./routes/email');
const { scheduleEmailDigests } = require('./services/scheduler');

const app = express();

// Middleware
app.use(cors());
// Custom JSON parser: safely handle empty or malformed JSON bodies to avoid crashes
app.use((req, res, next) => {
  const contentType = (req.headers['content-type'] || '').toLowerCase();

  if (contentType.includes('application/json')) {
    let raw = '';
    req.setEncoding('utf8');

    req.on('data', (chunk) => {
      raw += chunk;
    });

    req.on('end', () => {
      if (!raw || raw.trim().length === 0) {
        req.body = {};
        return next();
      }

      try {
        req.body = JSON.parse(raw);
        return next();
      } catch (err) {
        // If JSON is malformed, log and set empty body (avoid throwing)
        console.warn('Warning: malformed JSON body received, treating as empty object');
        req.body = {};
        return next();
      }
    });

    req.on('error', (err) => {
      console.warn('Request stream error while parsing JSON body:', err);
      req.body = {};
      return next();
    });
  } else {
    return next();
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/email', emailRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'News Digest Service API is running' });
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/newsdigest', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  
  // Start scheduled email digests
  scheduleEmailDigests();
  console.log('✅ Email scheduler initialized');
  
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  process.exit(1);
});

module.exports = app;

