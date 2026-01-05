import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="bg-white bg-opacity-5 backdrop-blur-md rounded-lg p-10 shadow-lg">
          <h1 className="text-5xl font-extrabold text-teal-300 mb-4">NEWSHUB</h1>
          <p className="text-gray-200 mb-6">
            Professional, personalized news digests delivered to your inbox. Manage your topics, send manual digests, and customize your preferences from a single dashboard.
          </p>

          <div className="flex gap-3">
            <Link to="/dashboard" className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-3 rounded-md font-medium">Manage Subscriptions</Link>
            <Link to="/manage" className="bg-gray-800 hover:bg-gray-700 text-gray-200 px-6 py-3 rounded-md font-medium">Settings & Scheduler</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white bg-opacity-5 p-6 rounded-md">
            <h3 className="text-teal-200 font-semibold mb-2">Personalized Topics</h3>
            <p className="text-gray-300 text-sm">Subscribe to the topics you care about and receive curated digests.</p>
          </div>
          <div className="bg-white bg-opacity-5 p-6 rounded-md">
            <h3 className="text-teal-200 font-semibold mb-2">Reliable Delivery</h3>
            <p className="text-gray-300 text-sm">Transactional email delivery via Brevo with verified sender support.</p>
          </div>
          <div className="bg-white bg-opacity-5 p-6 rounded-md">
            <h3 className="text-teal-200 font-semibold mb-2">Schedule & Automate</h3>
            <p className="text-gray-300 text-sm">Set up daily digests and let NEWSHUB send them automatically.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
