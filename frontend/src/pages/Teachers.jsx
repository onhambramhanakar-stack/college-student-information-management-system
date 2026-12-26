import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import {
  GraduationCap,
  Search,
  Plus,
  Phone,
  Mail,
  MapPin,
  BookOpen,
  Trash2,
  Building,
  UserCheck
} from 'lucide-react';

export default function Teachers({ onOpenAddTeacher }) {
  const { user } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  const currentRole = user?.role || 'admin';
  const canManage = currentRole === 'admin' || currentRole === 'principal';

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('role', 'Teacher');
      if (search) params.append('search', search);
      if (deptFilter !== 'All') params.append('department', deptFilter);

      const res = await apiRequest(`/staff?${params.toString()}`);
      if (res.success) {
        setTeachers(res.staff);
      }
    } catch (err) {
      console.error('Fetch teachers error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, [deptFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTeachers();
  };

  const handleDeleteTeacher = async (teacher) => {
    if (!window.confirm(`Are you sure you want to remove teacher "${teacher.name}" (${teacher.staff_id}) from the faculty directory?`)) {
      return;
    }
    try {
      const res = await apiRequest(`/staff/${teacher.id}`, { method: 'DELETE' });
      if (res.success) {
        fetchTeachers();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete teacher record');
    }
  };

  const departments = [
    'All',
    'Computer Science & Engg',
    'Information Technology',
    'Electronics & Telecom',
    'Mechanical Engineering'
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-blue-700" />
            Teachers & Faculty Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dedicated records of all professors, lecturers, and teaching faculty.
          </p>
        </div>

        {canManage && (
          <button
            onClick={onOpenAddTeacher}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add New Teacher
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by teacher name, ID (e.g. TCH101), or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs pt-1 border-t border-slate-100">
          <span className="font-semibold text-slate-500 mr-1">Department:</span>
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDeptFilter(dept)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                deptFilter === dept
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Teachers List / Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col justify-center items-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs text-slate-500 font-medium">Loading teacher records from database...</p>
          </div>
        ) : teachers.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <UserCheck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            No teacher records found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="p-3.5">Teacher ID</th>
                  <th className="p-3.5">Teacher Name & Designation</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Qualification & Specialization</th>
                  <th className="p-3.5">Cabin / Room</th>
                  <th className="p-3.5">Contact Details</th>
                  <th className="p-3.5 text-center">Status</th>
                  {canManage && <th className="p-3.5 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3.5 font-mono font-bold text-blue-900">
                      {t.staff_id}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900 text-sm">{t.name}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{t.designation || 'Faculty'}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md text-[11px]">
                        <Building className="w-3 h-3 text-slate-400" />
                        {t.department}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800">{t.qualification || 'M.Tech / Ph.D'}</div>
                      {t.specialization && (
                        <div className="text-[11px] text-slate-500 line-clamp-1">{t.specialization}</div>
                      )}
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {t.office_room || 'CS Block'}
                      </span>
                    </td>
                    <td className="p-3.5 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{t.email}</span>
                      </div>
                      {t.phone && (
                        <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{t.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {t.status || 'Active'}
                      </span>
                    </td>
                    {canManage && (
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteTeacher(t)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete teacher"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

