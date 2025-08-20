"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardStats from "../components/DashboardStats";
import QuickActions from "../components/QuickActions";
import "../styles/futuristic.css";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      navigate("/login");
      return;
    }

    try {
      setUser(JSON.parse(storedUser)); // parse the stored user object
    } catch (err) {
      console.error("Failed to parse user info:", err);
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center p-4">
        <div className="glass-card p-12 border-2 border-gold/30 rounded-2xl shadow-2xl shadow-gold/10">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gold/30 border-t-gold mx-auto"></div>
          <p className="text-white mt-6 text-center text-xl font-semibold glow-text">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        <div className="glass-card border-2 border-gold/30 rounded-2xl p-8 shadow-2xl shadow-gold/10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <h1 className="text-5xl lg:text-6xl font-bold text-white glow-text mb-3 tracking-tight">
                Luxury Hotel Management
              </h1>
              <p className="text-gray-300 text-xl font-medium">
                Welcome back, <span className="text-gold font-semibold">{user.username}</span>
              </p>
              <p className="text-gray-400 text-lg mt-1">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-8 py-4 bg-red-600/20 border-2 border-red-500/30 text-red-400 rounded-xl font-semibold text-lg hover:bg-red-600/30 hover:border-red-500/50 hover:text-red-300 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/20 backdrop-blur-sm"
            >
              <svg className="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Logout
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <DashboardStats />
          <QuickActions />

          <div className="glass-card border-2 border-gold/30 rounded-2xl p-8 shadow-2xl shadow-gold/10">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-white glow-text mb-2">Recent Activity</h2>
              <p className="text-gray-400 text-lg">Latest system activities and updates</p>
            </div>

            {/* Mocked Recent Activity - can be replaced with real API */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-gray-900/50 border-2 border-gold/20 rounded-xl hover:bg-gray-800/50 hover:border-gold/40 transition-all duration-300 hover:shadow-lg hover:shadow-gold/10 group">
                <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-gray-200 font-semibold text-lg group-hover:text-white transition-colors">
                    New reservation from John Doe
                  </span>
                </div>
                <span className="text-gold text-sm font-bold bg-gold/10 px-4 py-2 rounded-full border border-gold/30 hover:bg-gold/20 transition-colors">
                  2 minutes ago
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-gray-900/50 border-2 border-gold/20 rounded-xl hover:bg-gray-800/50 hover:border-gold/40 transition-all duration-300 hover:shadow-lg hover:shadow-gold/10 group">
                <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-200 font-semibold text-lg group-hover:text-white transition-colors">
                    Room 205 checked out
                  </span>
                </div>
                <span className="text-gold text-sm font-bold bg-gold/10 px-4 py-2 rounded-full border border-gold/30 hover:bg-gold/20 transition-colors">
                  15 minutes ago
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-gray-900/50 border-2 border-gold/20 rounded-xl hover:bg-gray-800/50 hover:border-gold/40 transition-all duration-300 hover:shadow-lg hover:shadow-gold/10 group">
                <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                  <div className="w-3 h-3 bg-gold rounded-full"></div>
                  <span className="text-gray-200 font-semibold text-lg group-hover:text-white transition-colors">
                    Payment received for booking #1234
                  </span>
                </div>
                <span className="text-gold text-sm font-bold bg-gold/10 px-4 py-2 rounded-full border border-gold/30 hover:bg-gold/20 transition-colors">
                  1 hour ago
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
