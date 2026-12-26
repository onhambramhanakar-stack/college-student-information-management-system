import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  LogOut,
  Building2,
  Calendar,
  ChevronDown,
  User,
  Bell,
  HelpCircle,
  Clock
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();

  const currentDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <header className="bg-[#0e2340] border-b border-slate-700/80 text-white sticky top-0 z-30 shadow-md no-print select-none">
      
      {/* Top Institutional Notification Stripe */}
      <div className="bg-[#09172b] border-b border-slate-800 px-4 sm:px-6 py-1 text-[11px] text-slate-300 flex justify-between items-center">
        <div className="flex items-center space-x-3 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold px-2 py-0.2 rounded text-[10px]">
            ACCREDITED
          </span>
          <span className="hidden sm:inline">Approved by AICTE & UGC • NAAC 'A+' Grade • Academic Year 2026–27</span>
          <span className="sm:hidden">CMCS SIMS Portal</span>
        </div>

        <div className="flex items-center space-x-4 text-slate-400 font-mono text-[10px]">
          <span className="hidden md:flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            Clerk & Academic Records Desk
          </span>
          <span>{currentDate}</span>
        </div>
      </div>

      {/* Main Masthead Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Official Emblem & College Title */}
          <div className="flex items-center space-x-3.5">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-0.5 shadow-md flex items-center justify-center text-slate-950 font-black text-lg border border-amber-300">
              <span className="tracking-tighter font-serif">CMCS</span>
            </div>
            <div>
              <div className="font-extrabold text-slate-100 text-base sm:text-lg tracking-tight uppercase leading-tight font-serif">
                College of Management and Computer Science
              </div>
              <div className="text-[11px] font-medium text-slate-300 tracking-wide flex items-center gap-2">
                <span>Student Information Management System (SIMS)</span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-400 font-semibold font-mono text-[10px]">CLERK PORTAL</span>
              </div>
            </div>
          </div>

          {/* Right Action Menu: User Profile, Role Badge & Controls */}
          <div className="flex items-center space-x-3">
            
            {/* User Role Badge (Static - No Role Switcher) */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/90 border border-slate-700 text-xs text-slate-200 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              <span className="font-medium text-slate-400">Role:</span>
              <span className="font-bold uppercase tracking-wider text-amber-300">{user?.role}</span>
            </div>

            {/* User Details & Sign Out */}
            <div className="flex items-center pl-3 border-l border-slate-700 space-x-3">
              <div className="text-right hidden md:block leading-tight">
                <div className="text-xs font-bold text-white">{user?.name}</div>
                <div className="text-[11px] text-slate-400">{user?.department || 'Administration'}</div>
              </div>

              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-300 hover:bg-slate-800/80 rounded-lg transition"
                title="Secure Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </div>
    </header>
  );
}
