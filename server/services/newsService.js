const axios = require('axios');

// Fetch news articles for a topic
const fetchNewsForTopic = async (topic, limit = 5) => {
  try {
    const NEWS_API_KEY = process.env.NEWS_API_KEY;
    if (!NEWS_API_KEY) {
      throw new Error('News API key not configured');
    }

    const response = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: topic,
        apiKey: NEWS_API_KEY,
        pageSize: limit,
        sortBy: 'publishedAt',
        language: 'en'
      }
    });

    if (response.data.status === 'ok') {
      return response.data.articles || [];
    }
    return [];
  } catch (error) {
    console.error(`Error fetching news for topic ${topic}:`, error.message);
    return [];
  }
};

// Generate news digest for multiple topics
const generateNewsDigest = async (topics) => {
  try {
    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return [];
    }

    // Fetch news for all topics in parallel
    const newsPromises = topics.map(async (topic) => {
      const articles = await fetchNewsForTopic(topic, 5);
      return {
        topic,
        articles: articles.map(article => ({
          title: article.title,
          description: article.description,
          url: article.url,
          urlToImage: article.urlToImage,
          publishedAt: article.publishedAt,
          source: {
            name: article.source?.name || 'Unknown'
          }
        }))
      };
    });

    const digest = await Promise.all(newsPromises);
    return digest;
  } catch (error) {
    console.error('Error generating news digest:', error);
    return [];
  }
};

module.exports = {
  fetchNewsForTopic,
  generateNewsDigest
};

