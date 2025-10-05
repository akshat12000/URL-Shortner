const express = require('express');
const shortid = require('shortid');
const Url = require('../models/Url');

const router = express.Router();

// @route   POST /api/url/shorten
// @desc    Create short URL
router.post('/shorten', async (req, res) => {
  const { originalUrl } = req.body;
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

  // Check if originalUrl is valid
  if (!originalUrl) {
    return res.status(400).json({ error: 'Please provide a valid URL' });
  }

  try {
    // Check if URL already exists
    let url = await Url.findOne({ originalUrl });

    if (url) {
      return res.json(url);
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
    res.json(url);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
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