const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Url = require('./models/Url');
require('dotenv').config();

const app = express();
// Allow PORT to be passed as command line argument
const PORT = process.argv[2] || process.env.PORT || 5000;
const SERVER_NAME = `Backend-Server-${PORT}`;

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/urlshortener', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log(`${SERVER_NAME}: Connected to MongoDB`);
}).catch((err) => {
  console.error(`${SERVER_NAME}: MongoDB connection error:`, err);
});

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const urlRoutes = require('./routes/url');

// Health check endpoint for load balancer
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    server: SERVER_NAME,
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// Basic route for testing
app.get('/', (req, res) => {
  res.json({ 
    message: 'URL Shortener API is running!',
    server: SERVER_NAME,
    port: PORT
  });
});

// Use routes
app.use('/api/url', urlRoutes);

// @route   GET /:code
// @desc    Redirect to original URL
app.get('/:code', async (req, res) => {
  try {
    const url = await Url.findOne({ urlCode: req.params.code });

    if (url) {
      // Increment click count
      url.clicks++;
      await url.save();
      
      return res.redirect(url.originalUrl);
    } else {
      return res.status(404).json({ error: 'No URL found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 ${SERVER_NAME} is running on http://localhost:${PORT}`);
});

module.exports = app;