import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import {
  CalendarCheck,
  Check,
  X as XIcon,
  Clock,
  Save,
  Search,
  Filter,
  Users,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function Attendance() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Default to teacher's department or 'Computer Science & Engg'
  const defaultDept = user?.department && user.department.includes('Engg') 
    ? user.department 
    : user?.department === 'Computer Science' 
    ? 'Computer Science' 
    : 'Computer Science & Engg';

  const [department, setDepartment] = useState(defaultDept);
  const [semester, setSemester] = useState('All');
  const [subject, setSubject] = useState('Database Management Systems');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const fetchClassStudents = async () => {
    try {
      setLoading(true);
      setMessage('');
      const params = new URLSearchParams();
      if (department && department !== 'All') params.append('department', department);
      if (semester && semester !== 'All') params.append('semester', semester);

      // 1. Fetch students for this class
      const res = await apiRequest(`/students?${params.toString()}`);
      if (res.success) {
        setStudents(res.students);

        // 2. Fetch existing attendance for this date & class
        const attParams = new URLSearchParams();
        attParams.append('date', date);
        if (department && department !== 'All') attParams.append('department', department);
        if (semester && semester !== 'All') attParams.append('semester', semester);

        const attRes = await apiRequest(`/attendance?${attParams.toString()}`);
        const existingMap = {};
        if (attRes.success && attRes.attendance) {
          attRes.attendance.forEach((a) => {
            existingMap[a.student_id] = a.status;
          });
        }

        // Initialize records: keep existing status if already marked, or default to 'Present'
        const initial = {};
        res.students.forEach((s) => {
          initial[s.student_id] = existingMap[s.student_id] || 'Present';
        });
        setAttendanceRecords(initial);
      }
    } catch (err) {
      console.error('Error fetching students for attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassStudents();
  }, [department, semester, date]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceRecords((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach((s) => {
      updated[s.student_id] = status;
    });
    setAttendanceRecords(updated);
  };

  const handleSubmitAttendance = async () => {
    if (students.length === 0) {
      alert('No students to mark attendance for.');
      return;
    }

    setSaving(true);
    setMessage('');
    try {
      const records = Object.keys(attendanceRecords).map((id) => ({
        student_id: id,
        status: attendanceRecords[id] || 'Present'
      }));

      const res = await apiRequest('/attendance/batch', {
        method: 'POST',
        body: JSON.stringify({
          date,
          subject: subject || 'General Classroom',
          semester: semester === 'All' ? 4 : Number(semester),
          records
        })
      });

      if (res.success) {
        setMessage(`✓ Attendance successfully recorded for ${records.length} students on ${date}!`);
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (err) {
      alert(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  // Filter students by local search query
  const filteredStudents = students.filter((s) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      s.first_name?.toLowerCase().includes(term) ||
      s.last_name?.toLowerCase().includes(term) ||
      s.roll_no?.toLowerCase().includes(term) ||
      s.student_id?.toLowerCase().includes(term)
    );
  });

  // Calculate live statistics
  const presentCount = Object.values(attendanceRecords).filter((s) => s === 'Present').length;
  const absentCount = Object.values(attendanceRecords).filter((s) => s === 'Absent').length;
  const lateCount = Object.values(attendanceRecords).filter((s) => s === 'Late').length;
  const attendanceRate = students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-emerald-600" />
            Class Attendance Register
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Mark daily classroom attendance, track attendance rates, and submit batch roll call.
          </p>
        </div>

        <button
          onClick={handleSubmitAttendance}
          disabled={saving || students.length === 0}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Submit Attendance'}
        </button>
      </div>

      {/* Success Notification Alert */}
      {message && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* 2. Class Selection & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Attendance Date *</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Department *</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-800"
          >
            <option value="All">All Departments</option>
            <option value="Computer Science & Engg">Computer Science & Engg</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Electronics & Telecom">Electronics & Telecom</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Computer Science">Computer Science</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Semester</label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-800"
          >
            <option value="All">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={String(s)}>Semester {s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Subject / Course Name</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Database Systems"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
          />
        </div>
      </div>

      {/* 3. Live Attendance Metrics & Quick Actions */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        
        {/* Statistics Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-700 mr-1 flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-500" />
            Roster: {students.length} Students
          </span>
          <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 font-bold">
            Present: {presentCount}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-rose-100 text-rose-800 font-bold">
            Absent: {absentCount}
          </span>
          {lateCount > 0 && (
            <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 font-bold">
              Late: {lateCount}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-md bg-blue-100 text-blue-900 font-bold">
            Attendance: {attendanceRate}%
          </span>
        </div>

        {/* Quick Batch Actions & Search */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-8 pr-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={() => handleMarkAll('Present')}
            className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-bold transition whitespace-nowrap"
          >
            All Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('Absent')}
            className="px-2.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-lg text-xs font-bold transition whitespace-nowrap"
          >
            All Absent
          </button>
        </div>

      </div>

      {/* 4. Student Attendance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col justify-center items-center">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs text-slate-500 font-medium">Loading class roster...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs space-y-1">
            <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-600">No students found matching this class filter.</p>
            <p className="text-[11px] text-slate-400">
              Try selecting "All Departments" or "All Semesters" above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="p-3.5">Roll No</th>
                  <th className="p-3.5">Student Name</th>
                  <th className="p-3.5">Department & Course</th>
                  <th className="p-3.5">Semester</th>
                  <th className="p-3.5 text-center">Mark Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((s) => {
                  const currentStatus = attendanceRecords[s.student_id] || 'Present';
                  const isPresent = currentStatus === 'Present';
                  const isAbsent = currentStatus === 'Absent';
                  const isLate = currentStatus === 'Late';

                  return (
                    <tr key={s.student_id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3.5 font-mono font-bold text-slate-800">
                        {s.roll_no}
                      </td>

                      <td className="p-3.5 font-bold text-slate-900 text-sm">
                        {s.first_name} {s.last_name}
                      </td>

                      <td className="p-3.5 text-slate-600">
                        <span className="font-medium text-slate-700">{s.department}</span>
                        <span className="text-[10px] text-slate-400 block">{s.course || 'B.Tech'}</span>
                      </td>

                      <td className="p-3.5 font-semibold text-slate-700">
                        Sem {s.semester}
                      </td>

                      <td className="p-3.5 text-center">
                        <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden shadow-sm">
                          
                          {/* Present Button */}
                          <button
                            type="button"
                            onClick={() => handleStatusChange(s.student_id, 'Present')}
                            className={`px-3 py-1.5 font-bold text-xs transition flex items-center gap-1 ${
                              isPresent
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            Present
                          </button>

                          {/* Absent Button */}
                          <button
                            type="button"
                            onClick={() => handleStatusChange(s.student_id, 'Absent')}
                            className={`px-3 py-1.5 font-bold text-xs transition flex items-center gap-1 border-l border-r border-slate-200 ${
                              isAbsent
                                ? 'bg-rose-600 text-white'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <XIcon className="w-3.5 h-3.5" />
                            Absent
                          </button>

                          {/* Late Button */}
                          <button
                            type="button"
                            onClick={() => handleStatusChange(s.student_id, 'Late')}
                            className={`px-3 py-1.5 font-bold text-xs transition flex items-center gap-1 ${
                              isLate
                                ? 'bg-amber-500 text-white'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            Late
                          </button>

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

    </div>
  );
}
