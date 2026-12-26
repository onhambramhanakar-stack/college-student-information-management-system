import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  FileSpreadsheet,
  CreditCard,
  UserCheck,
  FolderUp,
  Receipt,
  Shield,
  ShieldCheck,
  GraduationCap,
  Briefcase
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user } = useAuth();
  const role = user?.role || 'clerk';

  const navItems = [
    {
      id: 'dashboard',
      label: 'Clerk Dashboard',
      subtitle: 'Overview & Quick Actions',
      icon: LayoutDashboard,
      roles: ['admin', 'principal', 'teacher', 'clerk']
    },
    {
      id: 'students',
      label: 'Students Directory',
      subtitle: 'Add, Edit, View & Manage',
      icon: Users,
      roles: ['admin', 'principal', 'teacher', 'clerk']
    },
    {
      id: 'departments',
      label: 'Departments & Courses',
      subtitle: 'Department Lists & Courses',
      icon: Building2,
      roles: ['admin', 'principal', 'teacher', 'clerk'],
      badge: 'Core'
    },
    {
      id: 'export',
      label: 'Excel Export Center',
      subtitle: 'Multi-Sheet Dept Reports',
      icon: FileSpreadsheet,
      roles: ['admin', 'principal', 'clerk'],
      badge: '.XLSX'
    },
    {
      id: 'fees',
      label: 'Fee Collection',
      subtitle: 'Collect Fees & Print Receipts',
      icon: Receipt,
      roles: ['admin', 'principal', 'clerk']
    },
    {
      id: 'documents',
      label: 'Document Center',
      subtitle: 'Certificates & Marksheets',
      icon: FolderUp,
      roles: ['admin', 'principal', 'clerk']
    },
    {
      id: 'idcards',
      label: 'ID Cards & QR',
      subtitle: 'Smart Student ID Cards',
      icon: CreditCard,
      roles: ['admin', 'principal', 'teacher', 'clerk']
    },
    {
      id: 'teachers',
      label: 'Faculty & Teachers',
      subtitle: 'Academic Staff Directory',
      icon: GraduationCap,
      roles: ['admin', 'principal']
    },
    {
      id: 'clerks',
      label: 'Clerks Directory',
      subtitle: 'Office & Admissions Staff',
      icon: Briefcase,
      roles: ['admin', 'principal']
    },
    {
      id: 'users',
      label: 'User Accounts',
      subtitle: 'System Login Management',
      icon: Shield,
      roles: ['admin'],
      badge: 'Admin'
    }
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(role));

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 min-h-[calc(100vh-4.75rem)] flex flex-col justify-between p-3.5 no-print select-none">
      <div>
        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono">
          MAIN MENU
        </div>
        <nav className="space-y-1">
          {visibleItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-center justify-between group ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3 truncate">
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'}`} />
                  <div className="truncate text-left leading-tight">
                    <div className="text-xs font-semibold truncate">{item.label}</div>
                    <div className={`text-[10px] truncate ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                {item.badge && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold tracking-tight uppercase ${
                    isActive ? 'bg-blue-800 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Role Indicator Footer */}
      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 mt-6 text-xs text-slate-300 space-y-1">
        <div className="flex items-center justify-between font-bold">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Active Role:
          </span>
          <span className="uppercase text-[10px] bg-blue-900 text-blue-200 px-2 py-0.5 rounded font-mono">
            {role}
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          User: <strong className="text-white">{user?.name}</strong>
        </p>
      </div>
    </aside>
  );
}
