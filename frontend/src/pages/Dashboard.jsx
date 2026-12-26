import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import ResetPasswordModal from '../components/ResetPasswordModal';
import {
  Users,
  Building2,
  BookOpen,
  FileSpreadsheet,
  PlusCircle,
  FolderUp,
  CreditCard,
  Receipt,
  UserPlus,
  Key,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Lock,
  GraduationCap,
  Sparkles,
  ExternalLink,
  Shield
} from 'lucide-react';

export default function Dashboard({ setActiveTab, onOpenAddStudent, onOpenUploadDoc, onOpenAddUser }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [recentStudents, setRecentStudents] = useState([]);
  const [systemUsers, setSystemUsers] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [userFilter, setUserFilter] = useState('All');
  const [resetModalUser, setResetModalUser] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const [statsRes, deptRes, stuRes] = await Promise.all([
          apiRequest('/students/stats'),
          apiRequest('/departments'),
          apiRequest('/students?limit=5')
        ]);

        if (statsRes.success) setStats(statsRes.stats);
        if (deptRes.success) setDepartments(deptRes.departments || []);
        if (stuRes.success) setRecentStudents(stuRes.students || []);

        if (user?.role === 'admin') {
          const uRes = await apiRequest('/auth/users');
          if (uRes.success) {
            setSystemUsers(uRes.users);
            setUserCount(uRes.count || uRes.users.length);
          }
        }
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [user]);

  const role = user?.role || 'clerk';

  const filteredStaffUsers = systemUsers.filter((u) => {
    if (userFilter === 'All') return true;
    return u.role.toLowerCase() === userFilter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Official College Header Banner */}
      <div className="bg-gradient-to-r from-[#0e2340] to-[#1a3860] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-8">
          <GraduationCap className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950">
                {role === 'clerk' ? 'CLERK WORKSPACE' : `${role.toUpperCase()} PORTAL`}
              </span>
              <span className="text-xs text-sky-200">
                Approved by AICTE & UGC • NAAC 'A+' Grade
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-tight text-white">
              College of Management and Computer Science
            </h1>
            
            <p className="text-xs sm:text-sm text-sky-100 max-w-2xl leading-relaxed">
              Welcome back, <strong>{user?.name}</strong>. Manage student admissions, department academic records, course structures, and generate comprehensive Excel reports.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setActiveTab('export')}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
              <span>Export Excel Reports</span>
            </button>

            {(role === 'clerk' || role === 'admin') && (
              <button
                onClick={onOpenAddStudent}
                className="px-4 py-2.5 bg-white text-[#0e2340] hover:bg-sky-50 text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4 text-sky-700" />
                <span>New Admission</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Grid: Total Students, Total Departments, Total Courses (Req 2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Students */}
        <div
          onClick={() => setActiveTab('students')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-sky-500 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Students</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-800 flex items-center justify-center group-hover:scale-105 transition">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2 font-mono">
            {stats ? stats.totalStudents : '--'}
          </div>
          <div className="mt-2 text-xs text-emerald-700 flex items-center gap-1 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{stats?.activeStudents || 0} Active Enrolled</span>
          </div>
        </div>

        {/* Total Departments */}
        <div
          onClick={() => setActiveTab('departments')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-sky-500 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Departments</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center group-hover:scale-105 transition">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2 font-mono">
            {stats ? stats.totalDepartments : '--'}
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
            <span>CS, Management, IT, Commerce</span>
          </div>
        </div>

        {/* Total Courses */}
        <div
          onClick={() => setActiveTab('departments')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-sky-500 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Courses</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-800 flex items-center justify-center group-hover:scale-105 transition">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2 font-mono">
            {stats ? stats.totalCourses : '--'}
          </div>
          <div className="mt-2 text-xs text-purple-700 flex items-center gap-1 font-semibold">
            <span>BCA, BBA, MCA, MBA, B.Sc. IT & more</span>
          </div>
        </div>

        {/* Excel Reports Generated / Ready */}
        <div
          onClick={() => setActiveTab('export')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Excel Export Center</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-700 mt-2 font-mono">
            .XLSX
          </div>
          <div className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-semibold">
            <span>Multi-Sheet Dept Workbooks</span>
          </div>
        </div>

      </div>

      {/* 3. Quick Access Bar (Requirement 2) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          Quick Access & Essential Clerk Tools
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          
          <button
            onClick={onOpenAddStudent}
            className="p-3.5 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-slate-900">Add Student</div>
            <div className="text-[10px] text-slate-500">New Admission Form</div>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className="p-3.5 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl text-left transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <Users className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-slate-900">View Students</div>
            <div className="text-[10px] text-slate-500">Searchable & Paginated</div>
          </button>

          <button
            onClick={() => setActiveTab('departments')}
            className="p-3.5 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-xl text-left transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-slate-900">Departments</div>
            <div className="text-[10px] text-slate-500">4 Core Faculties</div>
          </button>

          <button
            onClick={() => setActiveTab('departments')}
            className="p-3.5 bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 rounded-xl text-left transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-slate-900">Courses</div>
            <div className="text-[10px] text-slate-500">14 Degree Programs</div>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className="p-3.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-left transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-2 group-hover:scale-105 transition">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-slate-900">Excel Export</div>
            <div className="text-[10px] text-slate-500">Generate .xlsx per Dept</div>
          </button>

        </div>
      </div>

      {/* 4. Departments Breakdown Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-serif">
              College Departments & Enrollment Status
            </h3>
            <p className="text-xs text-slate-500">
              Breakdown of academic courses and student enrollment across departments.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('departments')}
            className="text-xs font-bold text-sky-800 hover:text-sky-900 flex items-center gap-1"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {departments.map((dept) => (
            <div
              key={dept.id}
              onClick={() => setActiveTab('departments')}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-black font-mono bg-sky-100 text-sky-900 px-2 py-0.5 rounded">
                  {dept.dept_code}
                </span>
                <span className="text-xs font-bold font-mono text-emerald-700">
                  {dept.total_students} Enrolled
                </span>
              </div>
              <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                {dept.dept_name}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                {dept.total_courses} Courses • HOD: {dept.head_of_department}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Recent Student Admissions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-serif">
              Recent Student Admissions
            </h3>
            <p className="text-xs text-slate-500">
              Latest admitted students in the academic register.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('students')}
            className="text-xs font-bold text-sky-800 hover:underline flex items-center gap-1"
          >
            <span>View All Students</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">Roll No</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Course</th>
                <th className="py-2.5 px-3">Academic Year</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {recentStudents.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-2.5 px-3 font-bold text-slate-900">
                    {s.first_name} {s.last_name}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-sky-800">
                    {s.roll_no}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 truncate max-w-[180px]">
                    {s.department}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">
                    {s.course}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">
                    {s.academic_year || '2026-2027'}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      s.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {s.status || 'Active'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Admin User Management Section (if logged in as admin) */}
      {role === 'admin' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-sky-800" />
                <h3 className="text-sm font-bold text-slate-900 uppercase">
                  System User Management (Admin Only)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage logins for Principal, Teachers, and Clerks.
              </p>
            </div>

            <button
              onClick={onOpenAddUser}
              className="px-3.5 py-1.5 bg-[#0e2340] hover:bg-[#1a3860] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Staff Login</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Role</th>
                  <th className="p-2.5">Username</th>
                  <th className="p-2.5">Department</th>
                  <th className="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {systemUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-2.5 font-bold text-slate-900">{u.name}</td>
                    <td className="p-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-800 border">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-2.5 font-mono font-bold text-sky-900">{u.username}</td>
                    <td className="p-2.5 text-slate-600">{u.department}</td>
                    <td className="p-2.5 text-right">
                      <button
                        onClick={() => setResetModalUser(u)}
                        className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-semibold transition"
                      >
                        Reset Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reset Password Modal for Admin */}
      {resetModalUser && (
        <ResetPasswordModal
          user={resetModalUser}
          onClose={() => setResetModalUser(null)}
          onSuccess={(msg) => {
            setPasswordMsg(msg);
            setTimeout(() => setPasswordMsg(''), 4000);
          }}
        />
      )}

    </div>
  );
}
