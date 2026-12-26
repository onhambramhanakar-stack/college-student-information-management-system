import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import {
  Briefcase,
  Search,
  Plus,
  Phone,
  Mail,
  MapPin,
  Trash2,
  Building,
  UserCheck,
  FileCheck
} from 'lucide-react';

export default function Clerks({ onOpenAddClerk }) {
  const { user } = useAuth();
  const [clerks, setClerks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('All');

  const currentRole = user?.role || 'admin';
  const canManage = currentRole === 'admin' || currentRole === 'principal';

  const fetchClerks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('role', 'Clerk');
      if (search) params.append('search', search);
      if (sectionFilter !== 'All') params.append('department', sectionFilter);

      const res = await apiRequest(`/staff?${params.toString()}`);
      if (res.success) {
        setClerks(res.staff);
      }
    } catch (err) {
      console.error('Fetch clerks error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClerks();
  }, [sectionFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchClerks();
  };

  const handleDeleteClerk = async (clerk) => {
    if (!window.confirm(`Are you sure you want to remove clerk "${clerk.name}" (${clerk.staff_id})?`)) {
      return;
    }
    try {
      const res = await apiRequest(`/staff/${clerk.id}`, { method: 'DELETE' });
      if (res.success) {
        fetchClerks();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete clerk record');
    }
  };

  const sections = [
    'All',
    'Student Records & Admissions',
    'Accounts Section',
    'Admissions & Records'
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-amber-600" />
            Administrative Clerks Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dedicated records of admissions clerks, fee cashiers, and records registrars.
          </p>
        </div>

        {canManage && (
          <button
            onClick={onOpenAddClerk}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add New Clerk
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
              placeholder="Search by clerk name, ID (e.g. CLK201), or desk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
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
          <span className="font-semibold text-slate-500 mr-1">Office Section:</span>
          {sections.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectionFilter(sec)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                sectionFilter === sec
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* Clerks Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col justify-center items-center">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs text-slate-500 font-medium">Loading clerk records from database...</p>
          </div>
        ) : clerks.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <UserCheck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            No clerk records found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="p-3.5">Clerk ID</th>
                  <th className="p-3.5">Clerk Name & Designation</th>
                  <th className="p-3.5">Section / Department</th>
                  <th className="p-3.5">Assigned Counter / Desk</th>
                  <th className="p-3.5">Duties / Specialization</th>
                  <th className="p-3.5">Contact</th>
                  <th className="p-3.5 text-center">Status</th>
                  {canManage && <th className="p-3.5 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clerks.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3.5 font-mono font-bold text-amber-900">
                      {c.staff_id}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900 text-sm">{c.name}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{c.designation || 'Registrar Clerk'}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md text-[11px]">
                        <Building className="w-3 h-3 text-slate-400" />
                        {c.department}
                      </span>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {c.office_room || 'Admin Counter'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="font-medium text-slate-700">{c.specialization || 'Admissions & Records'}</div>
                      {c.qualification && (
                        <div className="text-[10px] text-slate-400">{c.qualification}</div>
                      )}
                    </td>
                    <td className="p-3.5 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{c.email}</span>
                      </div>
                      {c.phone && (
                        <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{c.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {c.status || 'Active'}
                      </span>
                    </td>
                    {canManage && (
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteClerk(c)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete clerk"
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

