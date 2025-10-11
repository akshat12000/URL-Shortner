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

  // Check if originalUrl is valid
  if (!originalUrl) {
    return res.status(400).json({ error: 'Please provide a valid URL' });
  }

  try {
    // Check if URL already exists
    let url = await Url.findOne({ originalUrl });

    if (url) {
      // Add server info to existing URL response
      return res.json({
        ...url.toObject(),
        servedBy: serverName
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
    
    // Add server info to response
    res.json({
      ...url.toObject(),
      servedBy: serverName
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