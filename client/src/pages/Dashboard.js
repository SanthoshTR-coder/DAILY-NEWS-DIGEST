import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const { user, updateUser } = useAuth();
  const [topics, setTopics] = useState([]);
  const [newTopic, setNewTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [news, setNews] = useState({});
  const [selectedTopic, setSelectedTopic] = useState(null);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const response = await axios.get(`${API_URL}/topics`);
      setTopics(response.data.topics || []);
    } catch (error) {
      console.error('Error fetching topics:', error);
    }
  };

  const addTopic = async (e) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await axios.post(`${API_URL}/topics`, {
        topic: newTopic.trim()
      });
      setTopics(response.data.topics);
      setNewTopic('');
      setMessage({ type: 'success', text: 'Topic added successfully!' });
      
      // Update user context
      if (user) {
        updateUser({ ...user, subscribedTopics: response.data.topics });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to add topic'
      });
    } finally {
      setLoading(false);
    }
  };

  const removeTopic = async (topic) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await axios.delete(`${API_URL}/topics/${topic}`);
      setTopics(response.data.topics);
      setMessage({ type: 'success', text: 'Topic removed successfully!' });
      
      // Update user context
      if (user) {
        updateUser({ ...user, subscribedTopics: response.data.topics });
      }
      
      // Clear news if removed topic was selected
      if (selectedTopic === topic) {
        setSelectedTopic(null);
        setNews({});
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to remove topic'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchNews = async (topic) => {
    setSelectedTopic(topic);
    setLoading(true);

    try {
      const response = await axios.get(`${API_URL}/news/${topic}`);
      setNews({ [topic]: response.data.articles || [] });
    } catch (error) {
      console.error('Error fetching news:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch news'
      });
    } finally {
      setLoading(false);
    }
  };

  const sendManualDigest = async () => {
    if (topics.length === 0) {
      setMessage({ type: 'error', text: 'Please subscribe to at least one topic' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await axios.post(`${API_URL}/email/send-digest`);
      setMessage({ type: 'success', text: response.data.message || 'Digest sent successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to send digest'
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleSubscription = async (enabled) => {
    setLoading(true);
    try {
      const response = await axios.put(`${API_URL}/topics/toggle`, {
        dailyDigest: enabled
      });
      if (user) {
        updateUser({
          ...user,
          emailPreferences: response.data.emailPreferences
        });
      }
      setMessage({ type: 'success', text: 'Subscription preferences updated!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update preferences'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-teal-200 mb-2">
            Welcome to NEWSHUB, {user?.name}!
          </h1>
          <p className="text-gray-300">
            Manage your subscriptions and preferences from this page.
          </p>
        </div>

        {message.text && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Subscription Control */}
        <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-lg shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white">Email Preferences</h2>
            <label className="flex items-center cursor-pointer">
              <span className="text-white mr-3">Daily Digest:</span>
              <input
                type="checkbox"
                checked={user?.emailPreferences?.dailyDigest ?? true}
                onChange={(e) => toggleSubscription(e.target.checked)}
                className="w-5 h-5 rounded"
              />
            </label>
          </div>
          <button
            onClick={sendManualDigest}
            disabled={loading || topics.length === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send Manual Digest Now
          </button>
        </div>

        {/* Topic Management */}
        <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-lg shadow-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Your Topics</h2>
          
          <form onSubmit={addTopic} className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Add a news topic (e.g., technology, sports, science)"
                className="flex-1 px-4 py-2 rounded-lg bg-white bg-opacity-20 border border-white border-opacity-30 text-white placeholder-white placeholder-opacity-70 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition disabled:opacity-50"
              >
                Add Topic
              </button>
            </div>
          </form>

          {topics.length === 0 ? (
            <p className="text-blue-200">No topics subscribed. Add a topic to get started!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {topics.map((topic, index) => (
                <div
                  key={index}
                  className="bg-white bg-opacity-20 rounded-lg p-4 flex items-center justify-between"
                >
                  <span className="text-white font-medium capitalize">{topic}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => fetchNews(topic)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                    >
                      View News
                    </button>
                    <button
                      onClick={() => removeTopic(topic)}
                      disabled={loading}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* News Display */}
        {selectedTopic && news[selectedTopic] && (
          <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-lg shadow-xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4">
              News: {selectedTopic.charAt(0).toUpperCase() + selectedTopic.slice(1)}
            </h2>
            <div className="space-y-4">
              {news[selectedTopic].slice(0, 5).map((article, index) => (
                <div
                  key={index}
                  className="bg-white bg-opacity-20 rounded-lg p-4 hover:bg-opacity-30 transition"
                >
                  <h3 className="text-white font-bold mb-2">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-300"
                    >
                      {article.title}
                    </a>
                  </h3>
                  {article.description && (
                    <p className="text-blue-100 text-sm mb-2">
                      {article.description.substring(0, 150)}...
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-blue-200">
                    <span>{article.source?.name || 'Unknown'}</span>
                    <span>
                      {new Date(article.publishedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

