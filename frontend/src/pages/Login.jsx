import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Phone,
  Mail
} from 'lucide-react';

export default function Login() {
  const { login, demoLogin } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(err.message || 'Invalid username or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans text-slate-800">
      
      {/* 1. Official College Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm py-3.5 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-[#0e2340] text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xl shadow-sm">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-extrabold text-base sm:text-lg text-slate-900 leading-tight font-serif tracking-tight">
                COLLEGE OF MANAGEMENT AND COMPUTER SCIENCE
              </h1>
              <p className="text-xs text-slate-500">
                Student Information Management System (SIMS) • Clerk & Academic Records Portal
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-500 hidden md:flex items-center space-x-4">
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              Helpline: +91 (022) 2555-0199
            </span>
            <span>|</span>
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              helpdesk@college.edu
            </span>
          </div>
        </div>
      </header>

      {/* 2. Main Center Login Box */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 max-w-md w-full p-6 sm:p-8">
          
          <div className="text-center pb-4 border-b border-slate-100">
            <h2 className="text-2xl font-bold text-slate-900 font-serif">Sign In</h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter your official college username and password to access the portal
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
              {error}
            </div>
          )}

          {/* Clean Standard Login Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Username / User ID
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full text-sm pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-blue-900 focus:outline-none font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full text-sm pl-9 pr-10 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-blue-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#0e2340] hover:bg-[#1a3860] text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Signing In...' : 'Sign In to Portal'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Quick Demo Logins */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center mb-2.5">
              Quick 1-Click Demo Login
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  setUsername('clerk');
                  setPassword('admin123');
                  setError('');
                  if (import.meta.env.VITE_DEMO_MODE === 'true') {
                    setLoading(true);
                    try { await demoLogin('clerk'); } finally { setLoading(false); }
                  }
                }}
                className="px-3 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-300/80 rounded-xl text-left transition"
              >
                <div className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                  <span>👤 Clerk Login</span>
                </div>
                <div className="text-[10px] text-amber-700 font-mono mt-0.5">clerk / admin123</div>
              </button>

              <button
                type="button"
                onClick={async () => {
                  setUsername('admin');
                  setPassword('admin123');
                  setError('');
                  if (import.meta.env.VITE_DEMO_MODE === 'true') {
                    setLoading(true);
                    try { await demoLogin('admin'); } finally { setLoading(false); }
                  }
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-left transition"
              >
                <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                  <span>🛡️ Admin Login</span>
                </div>
                <div className="text-[10px] text-slate-600 font-mono mt-0.5">admin / admin123</div>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* 3. Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 text-center text-xs text-slate-500">
        <p>© 2026 College of Management and Computer Science (CMCS). All Rights Reserved.</p>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Student Information Management System • Clerk & Academic Records Center
        </p>
      </footer>

    </div>
  );
}
