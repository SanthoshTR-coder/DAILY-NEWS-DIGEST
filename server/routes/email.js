const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const { sendDigestEmail } = require('../services/emailService');
const { generateNewsDigest } = require('../services/newsService');
const router = express.Router();

// Send manual digest email
router.post('/send-digest', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.subscribedTopics || user.subscribedTopics.length === 0) {
      return res.status(400).json({ message: 'No topics subscribed. Please subscribe to topics first.' });
    }

    // Generate digest
    const digest = await generateNewsDigest(user.subscribedTopics);

    // Send email
    const emailResult = await sendDigestEmail(user.email, user.name, digest);

    if (emailResult.success) {
      res.json({ 
        message: 'Digest email sent successfully',
        sentAt: new Date().toISOString()
      });
    } else {
      res.status(500).json({ 
        message: 'Failed to send email', 
        error: emailResult.error 
      });
    }
  } catch (error) {
    console.error('Send digest error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update email preferences
router.put('/preferences', authMiddleware, async (req, res) => {
  try {
    const { dailyDigest, digestTime, timezone } = req.body;
    const user = await User.findById(req.user._id);

    if (typeof dailyDigest === 'boolean') {
      user.emailPreferences.dailyDigest = dailyDigest;
    }
    if (digestTime) {
      user.emailPreferences.digestTime = digestTime;
    }
    if (timezone) {
      user.emailPreferences.timezone = timezone;
    }

    await user.save();

    res.json({ 
      message: 'Email preferences updated successfully',
      emailPreferences: user.emailPreferences
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

// Temporary debug route to trigger email send without auth (only in non-production)
if (process.env.NODE_ENV !== 'production') {
  router.post('/debug-send', async (req, res) => {
    try {
      const testEmail = req.body.email || process.env.TEST_SEND_EMAIL || 'test@example.com';
      const testName = req.body.name || 'Debug User';
      const testDigest = [
        { topic: 'debug', articles: [{ title: 'Debug Article', url: 'https://example.com', description: 'Debug description', source: { name: 'Debug' }, publishedAt: new Date().toISOString() }] }
      ];

      const emailResult = await sendDigestEmail(testEmail, testName, testDigest);
      if (emailResult.success) {
        return res.json({ message: 'Debug email sent', result: emailResult });
      }
      return res.status(500).json({ message: 'Debug send failed', error: emailResult.error });
    } catch (error) {
      console.error('Debug send error:', error);
      return res.status(500).json({ message: 'Server error', error: error.message });
    }
  });
}

