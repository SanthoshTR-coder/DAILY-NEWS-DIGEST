import React from 'react';
import Navbar from '../components/Navbar';

const Manage = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white bg-opacity-5 backdrop-blur-md rounded-lg p-8 shadow">
          <h2 className="text-2xl font-bold text-teal-200 mb-4">Settings & Scheduler</h2>
          <p className="text-gray-300 mb-4">Configure scheduled digests, timezone, and other email preferences.</p>
          <div className="bg-white bg-opacity-3 p-6 rounded-md">
            <p className="text-gray-300">Scheduler runs on the backend host. To change schedule, update cron settings in the server or use hosted cron jobs.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Manage;
