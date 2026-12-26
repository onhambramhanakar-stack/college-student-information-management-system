import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import ResetPasswordModal from '../components/ResetPasswordModal';
import {
  Shield,
  UserPlus,
  Search,
  Trash2,
  CheckCircle2,
  Users,
  Building,
  Key,
  Calendar,
  Lock
} from 'lucide-react';

export default function UserManagement({ onOpenAddUser }) {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [msg, setMsg] = useState('');
  const [resetUser, setResetUser] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/auth/users');
      if (res.success) {
        setUsers(res.users);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (u) => {
    if (u.id === currentUser?.id) {
      alert('You cannot delete your own logged-in admin account.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete user account "${u.username}" (${u.name})?`)) {
      return;
    }
    try {
      const res = await apiRequest(`/auth/users/${u.id}`, { method: 'DELETE' });
      if (res.success) {
        setMsg(`User "${u.username}" deleted successfully.`);
        setTimeout(() => setMsg(''), 3000);
        fetchUsers();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete user');
    }
  };

  const filtered = users.filter(u => {
    const term = search.toLowerCase();
    const matchSearch =
      u.name?.toLowerCase().includes(term) ||
      u.username?.toLowerCase().includes(term) ||
      u.department?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term);
    const matchRole = roleFilter === 'All' || u.role.toLowerCase() === roleFilter.toLowerCase();
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-5">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-serif flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-900" />
            System User Accounts & Login Management (Admin)
          </h2>
          <p className="text-xs text-slate-500">
            Create, inspect, and manage login accounts for Teachers, Clerks, Principals, and Administrators.
          </p>
        </div>

        <button
          onClick={onOpenAddUser}
          className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          Add New User (Teacher / Clerk / Principal)
        </button>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {msg}
        </div>
      )}

      {/* Info Callout */}
      <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Key className="w-4 h-4 text-blue-800 flex-shrink-0" />
          <span>
            <strong>How It Works:</strong> Any user added here can immediately sign in on the login page using their chosen username and password.
          </span>
        </div>
        <span className="text-[11px] font-mono font-bold bg-white text-blue-900 px-2 py-0.5 rounded border border-blue-200">
          Total Users: {users.length}
        </span>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, username, department..."
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
          <span className="font-semibold text-slate-600">Filter Role:</span>
          {['All', 'Teacher', 'Clerk', 'Principal', 'Admin'].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                roleFilter === r
                  ? 'bg-blue-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center items-center">
            <div className="w-8 h-8 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            No user accounts found matching your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="p-3">User & Login ID</th>
                  <th className="p-3">Role / Cadre</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Contact Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Account Created</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(u => {
                  const roleUpper = u.role?.toUpperCase();
                  const isCurrent = u.id === currentUser?.id;

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition">
                      
                      {/* Name and Username */}
                      <td className="p-3">
                        <div className="font-bold text-slate-900 text-xs">{u.name}</div>
                        <div className="font-mono text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                          <Lock className="w-3 h-3 text-slate-400" />
                          <span>Username: </span>
                          <strong className="text-blue-900 font-bold">{u.username}</strong>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'principal'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : u.role === 'teacher'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : u.role === 'clerk'
                            ? 'bg-blue-100 text-blue-900 border border-blue-300'
                            : 'bg-purple-100 text-purple-900 border border-purple-300'
                        }`}>
                          {roleUpper}
                        </span>
                        {isCurrent && (
                          <span className="block text-[9px] text-slate-400 mt-0.5 font-semibold">
                            (You)
                          </span>
                        )}
                      </td>

                      {/* Department */}
                      <td className="p-3 font-medium text-slate-700">
                        {u.department || 'General Administration'}
                      </td>

                      {/* Email */}
                      <td className="p-3 font-mono text-slate-600">
                        {u.email}
                      </td>

                      {/* Phone */}
                      <td className="p-3 text-slate-600 font-mono">
                        {u.phone || '—'}
                      </td>

                      {/* Created Date */}
                      <td className="p-3 text-slate-500 font-mono text-[11px]">
                        {u.created_at ? u.created_at.split('T')[0] : 'Active'}
                      </td>

                      {/* Action */}
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setResetUser(u)}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm transition"
                            title="Reset User Password"
                          >
                            <Key className="w-3.5 h-3.5 text-amber-700" />
                            <span>Reset Password</span>
                          </button>

                          {!isCurrent ? (
                            <button
                              onClick={() => handleDelete(u)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete User Account"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic px-1">Protected</span>
                          )}
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reset Password Modal */}
      {resetUser && (
        <ResetPasswordModal
          user={resetUser}
          onClose={() => setResetUser(null)}
          onSuccess={(u) => {
            setMsg(`Password for user "${u.username}" (${u.name}) has been reset successfully!`);
            setTimeout(() => setMsg(''), 4000);
            fetchUsers();
          }}
        />
      )}

    </div>
  );
}
