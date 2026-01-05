const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get user's subscribed topics
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('subscribedTopics');
    res.json({ topics: user.subscribedTopics || [] });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add topic to subscription
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic || typeof topic !== 'string' || topic.trim() === '') {
      return res.status(400).json({ message: 'Please provide a valid topic' });
    }

    const topicLower = topic.trim().toLowerCase();
    const user = await User.findById(req.user._id);

    // Check if topic already exists
    if (user.subscribedTopics.includes(topicLower)) {
      return res.status(400).json({ message: 'Topic already subscribed' });
    }

    // Add topic
    user.subscribedTopics.push(topicLower);
    await user.save();

    res.json({ 
      message: 'Topic added successfully', 
      topics: user.subscribedTopics 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove topic from subscription
router.delete('/:topic', authMiddleware, async (req, res) => {
  try {
    const { topic } = req.params;
    const topicLower = topic.trim().toLowerCase();

    const user = await User.findById(req.user._id);

    // Remove topic
    user.subscribedTopics = user.subscribedTopics.filter(
      t => t !== topicLower
    );
    await user.save();

    res.json({ 
      message: 'Topic removed successfully', 
      topics: user.subscribedTopics 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Toggle subscription status
router.put('/toggle', authMiddleware, async (req, res) => {
  try {
    const { dailyDigest } = req.body;
    const user = await User.findById(req.user._id);

    if (typeof dailyDigest === 'boolean') {
      user.emailPreferences.dailyDigest = dailyDigest;
      await user.save();
    }

    res.json({ 
      message: 'Subscription status updated', 
      emailPreferences: user.emailPreferences 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

