const express = require('express');
const shortid = require('shortid');
const Url = require('../models/Url');

const router = express.Router();

// @route   POST /api/url/shorten
// @desc    Create short URL
router.post('/shorten', async (req, res) => {
  const { originalUrl } = req.body;
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  const serverPort = process.argv[2] || process.env.PORT || 5000;
  const serverName = `Backend-Server-${serverPort}`;
  const urlCache = req.app.locals.urlCache;

  // Check if originalUrl is valid
  if (!originalUrl) {
    return res.status(400).json({ error: 'Please provide a valid URL' });
  }

  try {
    // Check if URL already exists
    let url = await Url.findOne({ originalUrl });

    if (url) {
      // Cache the existing URL if not already cached
      if (!urlCache.has(url.urlCode)) {
        urlCache.set(url.urlCode, url.toObject());
        console.log(`${serverName}: Cached existing URL ${url.urlCode}`);
      }
      
      // Add server info to existing URL response
      return res.json({
        ...url.toObject(),
        servedBy: serverName,
        cached: urlCache.has(url.urlCode)
      });
    }

    // Generate URL code
    const urlCode = shortid.generate();
    const shortUrl = `${baseUrl}/${urlCode}`;

    // Create new URL
    url = new Url({
      originalUrl,
      shortUrl,
      urlCode
    });

    await url.save();
    
    // Cache the new URL immediately (it might become popular)
    urlCache.set(urlCode, url.toObject());
    console.log(`${serverName}: Created and cached new URL ${urlCode}`);
    
    // Add server info to response
    res.json({
      ...url.toObject(),
      servedBy: serverName,
      cached: true
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error', servedBy: serverName });
  }
});

// @route   GET /api/url
// @desc    Get all URLs
router.get('/', async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });
    res.json(urls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;