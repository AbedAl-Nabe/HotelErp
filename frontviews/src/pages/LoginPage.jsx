"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

export default function LoginPage() {
  const [username, setUsername] = useState(""); // changed from email
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Call login with username (not email)
      const response = await authService.login(username, password);

      if (response.token) {
        localStorage.setItem("token", response.token);
        // Optionally store user info
        localStorage.setItem("user", JSON.stringify(response.user));
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err?.response?.data?.error || "Invalid username or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen futuristic-bg relative overflow-hidden">
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-gradient-to-br from-yellow-400/10 to-transparent blur-3xl animate-pulse"></div>
          <div
            className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-gradient-to-tr from-yellow-400/5 to-transparent blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="relative z-10 w-full max-w-md mx-4">
          <div className="card-luxury p-8 sm:p-10 glow-effect w-full">
            <div className="text-center mb-8">
              <h1 className="text-5xl font-bold text-white mb-3 tracking-tight" style={{ fontFamily: "Work Sans, sans-serif" }}>
                ABED'S CRIB 
              </h1>
              <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-yellow-400 to-transparent mx-auto mb-3"></div>
              <h2 className="text-xl text-yellow-400 mb-6 font-semibold tracking-wider" style={{ fontFamily: "Work Sans, sans-serif" }}>
                HOTEL MANAGEMENT
              </h2>
              <p className="text-gray-300 text-sm" style={{ fontFamily: "Open Sans, sans-serif" }}>
                Access your command center
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Username field */}
              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-semibold text-gray-200 mb-3 tracking-wide"
                  style={{ fontFamily: "Open Sans, sans-serif" }}
                >
                  USERNAME
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-luxury w-full"
                  placeholder="john_doe"
                  required
                />
              </div>

              {/* Password field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-200 mb-3 tracking-wide"
                  style={{ fontFamily: "Open Sans, sans-serif" }}
                >
                  PASSWORD
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-luxury w-full"
                  placeholder="••••••••"
                  required
                />
              </div>

              {error && (
                <div className="text-red-400 text-sm text-center bg-red-900/20 border-2 border-red-500/30 rounded-lg p-4 backdrop-blur-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="btn-luxury w-full text-lg font-semibold tracking-wide"
              >
                {isLoading ? "ACCESSING..." : "ACCESS SYSTEM"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
