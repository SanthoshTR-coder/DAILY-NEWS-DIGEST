const express = require('express');
const axios = require('axios');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get news articles for a specific topic
router.get('/:topic', authMiddleware, async (req, res) => {
  try {
    const { topic } = req.params;
    const { page = 1, pageSize = 10 } = req.query;

    if (!topic) {
      return res.status(400).json({ message: 'Topic is required' });
    }

    const NEWS_API_KEY = process.env.NEWS_API_KEY;
    if (!NEWS_API_KEY) {
      return res.status(500).json({ message: 'News API key not configured' });
    }

    // Fetch news from News API
    const response = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: topic,
        apiKey: NEWS_API_KEY,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        sortBy: 'publishedAt',
        language: 'en'
      }
    });

    if (response.data.status === 'ok') {
      res.json({
        articles: response.data.articles,
        totalResults: response.data.totalResults,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      });
    } else {
      res.status(500).json({ message: 'Failed to fetch news', error: response.data.message });
    }
  } catch (error) {
    console.error('News API error:', error.response?.data || error.message);
    res.status(500).json({ 
      message: 'Failed to fetch news', 
      error: error.response?.data?.message || error.message 
    });
  }
});

// Get news for multiple topics (for digest)
router.post('/digest', authMiddleware, async (req, res) => {
  try {
    const { topics } = req.body;

    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ message: 'Topics array is required' });
    }

    const NEWS_API_KEY = process.env.NEWS_API_KEY;
    if (!NEWS_API_KEY) {
      return res.status(500).json({ message: 'News API key not configured' });
    }

    // Fetch news for each topic
    const newsPromises = topics.map(async (topic) => {
      try {
        const response = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: topic,
            apiKey: NEWS_API_KEY,
            pageSize: 5, // Limit to 5 articles per topic for digest
            sortBy: 'publishedAt',
            language: 'en'
          }
        });

        if (response.data.status === 'ok') {
          return {
            topic,
            articles: response.data.articles || []
          };
        }
        return { topic, articles: [] };
      } catch (error) {
        console.error(`Error fetching news for topic ${topic}:`, error.message);
        return { topic, articles: [] };
      }
    });

    const results = await Promise.all(newsPromises);

    res.json({
      digest: results,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Digest generation error:', error);
    res.status(500).json({ 
      message: 'Failed to generate digest', 
      error: error.message 
    });
  }
});

module.exports = router;

