const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Url = require('./models/Url');
const LRUCache = require('./cache/LRUCache');
require('dotenv').config();

const app = express();
// Allow PORT to be passed as command line argument
const PORT = process.argv[2] || process.env.PORT || 5000;
const SERVER_NAME = `Backend-Server-${PORT}`;

// Initialize LRU Cache for top 4 URLs
const urlCache = new LRUCache(4);
console.log(`${SERVER_NAME}: Initialized LRU Cache with capacity of 4`);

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

// Make cache available to routes
app.locals.urlCache = urlCache;
app.locals.serverName = SERVER_NAME;

// Import routes
const urlRoutes = require('./routes/url');

// Health check endpoint for load balancer
app.get('/health', (req, res) => {
  const cacheStats = urlCache.getStats();
  res.json({ 
    status: 'healthy', 
    server: SERVER_NAME,
    port: PORT,
    timestamp: new Date().toISOString(),
    cache: {
      enabled: true,
      ...cacheStats
    }
  });
});

// Cache statistics endpoint
app.get('/cache/stats', (req, res) => {
  const stats = urlCache.getStats();
  const cachedItems = urlCache.getAllItems();
  
  res.json({
    server: SERVER_NAME,
    port: PORT,
    timestamp: new Date().toISOString(),
    cacheStats: stats,
    cachedUrls: cachedItems
  });
});

// Cache management endpoints
app.get('/cache/items', (req, res) => {
  const cachedItems = urlCache.getAllItems();
  res.json({
    server: SERVER_NAME,
    items: cachedItems,
    count: cachedItems.length
  });
});

app.delete('/cache/clear', (req, res) => {
  const oldStats = urlCache.getStats();
  urlCache.clear();
  res.json({
    server: SERVER_NAME,
    message: 'Cache cleared successfully',
    clearedItems: oldStats.size,
    newStats: urlCache.getStats()
  });
});

// Test endpoint to manually test cache behavior
app.get('/cache/test/:code', async (req, res) => {
  const urlCode = req.params.code;
  
  console.log(`${SERVER_NAME}: Testing cache for ${urlCode}`);
  
  // First check cache
  let cachedUrl = urlCache.get(urlCode);
  if (cachedUrl) {
    res.json({
      server: SERVER_NAME,
      result: 'cache_hit',
      url: cachedUrl,
      cacheStats: urlCache.getStats()
    });
  } else {
    // Try database
    const dbUrl = await Url.findOne({ urlCode: urlCode });
    if (dbUrl) {
      urlCache.set(urlCode, dbUrl.toObject());
      res.json({
        server: SERVER_NAME,
        result: 'cache_miss_added',
        url: dbUrl.toObject(),
        cacheStats: urlCache.getStats()
      });
    } else {
      res.json({
        server: SERVER_NAME,
        result: 'not_found',
        cacheStats: urlCache.getStats()
      });
    }
  }
});

// Basic route for testing
app.get('/', (req, res) => {
  const cacheStats = urlCache.getStats();
  res.json({ 
    message: 'URL Shortener API is running!',
    server: SERVER_NAME,
    port: PORT,
    cache: {
      enabled: true,
      ...cacheStats
    }
  });
});

// Use routes
app.use('/api/url', urlRoutes);

// @route   GET /:code
// @desc    Redirect to original URL (with caching)
app.get('/:code', async (req, res) => {
  const urlCode = req.params.code;
  
  console.log(`${SERVER_NAME}: Processing redirect request for ${urlCode}`);
  
  try {
    // Check cache first
    let url = urlCache.get(urlCode);
    let fromCache = false;
    
    if (url) {
      // Cache hit - use cached data
      fromCache = true;
      console.log(`${SERVER_NAME}: ✅ Cache HIT for ${urlCode} - serving from cache`);
    } else {
      // Cache miss - fetch from database
      console.log(`${SERVER_NAME}: ❌ Cache MISS for ${urlCode} - fetching from database`);
      url = await Url.findOne({ urlCode: urlCode });
      
      if (url) {
        // Add to cache for future requests
        urlCache.set(urlCode, url.toObject());
        console.log(`${SERVER_NAME}: 📥 Added ${urlCode} to cache for future requests`);
      }
    }

    if (url) {
      // Increment click count (always update in database)
      if (!fromCache) {
        url.clicks++;
        await url.save();
        // Update cache with new click count (this is a new addition to cache)
        urlCache.set(urlCode, url.toObject());
      } else {
        // Update database for cached item
        await Url.updateOne(
          { urlCode: urlCode },
          { $inc: { clicks: 1 } }
        );
        // Update cache with incremented clicks (use update method to preserve hit stats)
        url.clicks++;
        urlCache.update(urlCode, url);
      }
      
      console.log(`${SERVER_NAME}: Redirecting ${urlCode} to ${url.originalUrl} (clicks: ${url.clicks}, cached: ${fromCache})`);
      return res.redirect(url.originalUrl);
    } else {
      console.log(`${SERVER_NAME}: URL not found for code: ${urlCode}`);
      return res.status(404).json({ error: 'No URL found' });
    }
  } catch (error) {
    console.error(`${SERVER_NAME}: Error processing redirect for ${urlCode}:`, error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 ${SERVER_NAME} is running on http://localhost:${PORT}`);
});

module.exports = app;