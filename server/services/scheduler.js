const cron = require('node-cron');
const User = require('../models/User');
const { generateNewsDigest } = require('./newsService');
const { sendDigestEmail } = require('./emailService');

// Convert time string (HH:MM) to cron expression
const timeToCron = (timeString, timezone = 'UTC') => {
  const [hours, minutes] = timeString.split(':').map(Number);
  // Cron format: minute hour day month dayOfWeek
  // Run daily at specified time
  return `${minutes} ${hours} * * *`;
};

// Send digest to a single user
const sendUserDigest = async (user) => {
  try {
    if (!user.emailPreferences.dailyDigest) {
      return; // User has disabled daily digest
    }

    if (!user.subscribedTopics || user.subscribedTopics.length === 0) {
      return; // No topics subscribed
    }

    // Generate digest
    const digest = await generateNewsDigest(user.subscribedTopics);

    if (digest.length === 0 || digest.every(t => t.articles.length === 0)) {
      console.log(`No news found for user ${user.email}`);
      return;
    }

    // Send email
    const result = await sendDigestEmail(user.email, user.name, digest);
    
    if (result.success) {
      console.log(`✅ Digest sent to ${user.email}`);
    } else {
      console.error(`❌ Failed to send digest to ${user.email}:`, result.error);
    }
  } catch (error) {
    console.error(`Error sending digest to user ${user.email}:`, error);
  }
};

// Schedule email digests for all users
const scheduleEmailDigests = () => {
  // Run every hour to check for users who should receive digests
  // This approach is more flexible than individual cron jobs per user
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('🕐 Checking for scheduled email digests...');
      
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();

      // Find all active users with daily digest enabled
      const users = await User.find({
        isActive: true,
        'emailPreferences.dailyDigest': true,
        subscribedTopics: { $exists: true, $ne: [] }
      });

      console.log(`Found ${users.length} users eligible for digest`);

      // Process users in batches to avoid overwhelming the system
      for (const user of users) {
        const digestTime = user.emailPreferences.digestTime || '09:00';
        const [digestHour, digestMinute] = digestTime.split(':').map(Number);

        // Check if it's time to send digest (within the current hour)
        if (currentHour === digestHour && currentMinute === 0) {
          await sendUserDigest(user);
        }
      }
    } catch (error) {
      console.error('Error in scheduled digest job:', error);
    }
  });

  // Also run a daily job at 9 AM UTC as a fallback
  cron.schedule('0 9 * * *', async () => {
    try {
      console.log('📧 Running daily digest job...');
      
      const users = await User.find({
        isActive: true,
        'emailPreferences.dailyDigest': true,
        subscribedTopics: { $exists: true, $ne: [] }
      });

      // Send to users with default time (9:00) or no specific time set
      for (const user of users) {
        const digestTime = user.emailPreferences.digestTime || '09:00';
        if (digestTime === '09:00') {
          await sendUserDigest(user);
        }
      }
    } catch (error) {
      console.error('Error in daily digest job:', error);
    }
  });

  console.log('✅ Email scheduler configured');
};

module.exports = {
  scheduleEmailDigests,
  sendUserDigest
};

