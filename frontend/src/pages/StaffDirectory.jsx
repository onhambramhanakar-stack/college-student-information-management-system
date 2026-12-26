import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import {
  UserCheck,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  BookOpen,
  Plus,
  Trash2,
  Building,
  Briefcase,
  Calendar
} from 'lucide-react';

export default function StaffDirectory({ onOpenAddStaff }) {
  const { user } = useAuth();
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const currentRole = user?.role || 'admin';

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter !== 'All') params.append('role', roleFilter);
      if (deptFilter !== 'All') params.append('department', deptFilter);

      const res = await apiRequest(`/staff?${params.toString()}`);
      if (res.success) {
        setStaffList(res.staff);
      }
    } catch (err) {
      console.error('Fetch staff error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [roleFilter, deptFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStaff();
  };

  const handleDeleteStaff = async (staffMember) => {
    if (!window.confirm(`Remove ${staffMember.name} from academic staff directory?`)) {
      return;
    }
    try {
      const res = await apiRequest(`/staff/${staffMember.id}`, { method: 'DELETE' });
      if (res.success) {
        fetchStaff();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete staff record');
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-serif flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-700" />
            Faculty & Administrative Staff Directory
          </h2>
          <p className="text-xs text-slate-500">
            Instant institutional lookup for professors, lecturers, clerks, deans, and administrative officers.
          </p>
        </div>

        {(currentRole === 'admin' || currentRole === 'principal') && (
          <button
            onClick={onOpenAddStaff}
            className="px-3.5 py-2 bg-[#0e2340] hover:bg-[#1a3860] text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Faculty / Staff Member
          </button>
        )}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by faculty name, designation, department, cabin room or specialization..."
              className="w-full text-xs pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-900 transition"
          >
            Search Directory
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-600 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            Filter by Cadre:
          </span>

          {['All', 'Teacher', 'Clerk', 'Principal', 'Staff'].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                roleFilter === r
                  ? 'bg-[#0e2340] text-white shadow-sm font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {r === 'All' ? 'All Roles' : r === 'Teacher' ? 'Faculty / Teachers' : r === 'Clerk' ? 'Clerks & Registrar' : r}
            </button>
          ))}

          <div className="ml-auto">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-2.5 py-1 border border-slate-300 rounded-lg text-slate-700 bg-slate-50 text-xs font-medium focus:outline-none"
            >
              <option value="All">All Departments</option>
              <option value="Computer Science & Engg">Computer Science & Engg</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics & Telecom">Electronics & Telecom</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
              <option value="Student Records & Admissions">Student Records & Admissions</option>
              <option value="Accounts Section">Accounts Section</option>
              <option value="Office of the Principal">Office of the Principal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Staff Cards Grid */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-4 border-slate-800 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : staffList.length === 0 ? (
        <div className="py-16 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
          <UserCheck className="w-10 h-10 mx-auto mb-2 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">No staff members found matching criteria.</p>
          <p className="text-xs text-slate-400 mt-1">Try broadening your search query or reset filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staffList.map(staff => {
            const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${staff.name}&backgroundColor=0e2340`;
            const isTeacher = staff.role === 'Teacher';
            const isClerk = staff.role === 'Clerk';
            const isPrincipal = staff.role === 'Principal';

            return (
              <div
                key={staff.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition p-4 flex flex-col justify-between"
              >
                <div>
                  
                  {/* Top Role Badge & Staff ID */}
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      isPrincipal
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : isTeacher
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : isClerk
                        ? 'bg-sky-100 text-sky-900 border border-sky-300'
                        : 'bg-slate-100 text-slate-800'
                    }`}>
                      {staff.role}
                    </span>

                    <span className="text-[11px] font-mono font-bold text-slate-500">
                      {staff.staff_id}
                    </span>
                  </div>

                  {/* Profile Row */}
                  <div className="flex items-start space-x-3 mt-3">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-300 overflow-hidden flex-shrink-0">
                      <img src={avatar} alt={staff.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="font-bold text-slate-900 text-sm font-serif truncate">
                        {staff.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-700 leading-tight truncate mt-0.5">
                        {staff.designation}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{staff.department}</p>
                    </div>
                  </div>

                  {/* Information Box */}
                  <div className="mt-3.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 truncate">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-700 flex-shrink-0" />
                      <span className="truncate font-medium">{staff.qualification || 'Postgraduate'}</span>
                    </div>

                    <div className="flex items-center gap-1.5 truncate">
                      <Building className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span className="truncate text-slate-700 font-medium">Cabin: {staff.office_room || 'Main Campus'}</span>
                    </div>

                    {staff.specialization && (
                      <div className="pt-1 border-t border-slate-200 text-[11px] text-slate-600 line-clamp-2">
                        <strong>Focus:</strong> {staff.specialization}
                      </div>
                    )}
                  </div>

                </div>

                {/* Contact and Management Footer */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {staff.phone && (
                      <a
                        href={`tel:${staff.phone}`}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                        title="Call Office / Intercom"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                    )}
                    {staff.email && (
                      <a
                        href={`mailto:${staff.email}`}
                        className="px-2.5 py-1 bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                        title="Send Official Mail"
                      >
                        <Mail className="w-3 h-3" />
                        <span>Email</span>
                      </a>
                    )}
                  </div>

                  {currentRole === 'admin' && (
                    <button
                      onClick={() => handleDeleteStaff(staff)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                      title="Remove Staff"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
