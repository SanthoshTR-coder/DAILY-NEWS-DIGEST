import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-900 bg-opacity-95 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-6">
            <Link to="/" className="text-teal-300 text-2xl font-extrabold tracking-wide">
              NEWSHUB
            </Link>
            <Link
              to="/dashboard"
              className="text-gray-300 hover:text-teal-200 px-3 py-2 rounded-md text-sm font-medium"
            >
              Subscriptions
            </Link>
            <Link
              to="/manage"
              className="text-gray-300 hover:text-teal-200 px-3 py-2 rounded-md text-sm font-medium"
            >
              Manage
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/profile"
              className="text-gray-300 hover:text-teal-200 px-3 py-2 rounded-md text-sm font-medium"
            >
              Profile
            </Link>
            <span className="text-gray-200 px-3 py-2 text-sm hidden sm:inline">
              {user?.name}
            </span>
            <button
              onClick={handleLogout}
              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

