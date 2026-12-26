import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, API_ROOT } from '../api';
import * as XLSX from 'xlsx';
import {
  Users,
  Search,
  Filter,
  Plus,
  CreditCard,
  FileText,
  Eye,
  Edit,
  Trash2,
  FolderUp,
  Download,
  GraduationCap,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Building2,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';

const DEPARTMENT_COURSES = {
  'Department of Computer Science': [
    'BCA',
    'B.Sc. Computer Science',
    'MCA',
    'M.Sc. Computer Science'
  ],
  'Department of Management Studies': [
    'BBA',
    'MBA',
    'BMS',
    'Executive MBA'
  ],
  'Department of Information Technology': [
    'B.Sc. Information Technology',
    'M.Sc. Information Technology',
    'PGDCA'
  ],
  'Department of Commerce & Finance': [
    'B.Com (Computer Applications)',
    'M.Com (E-Commerce & Management)',
    'B.Com (Banking & Insurance)'
  ]
};

export default function Students({
  onOpenIDCard,
  onOpenDetails,
  onOpenAddStudent,
  onOpenEditStudent,
  onOpenUploadDoc
}) {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [academicYearFilter, setAcademicYearFilter] = useState('All');
  const [semFilter, setSemFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionMsg, setActionMsg] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Delete modal state
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const role = user?.role || 'clerk';
  const canManage = role === 'admin' || role === 'clerk';

  // Available courses dynamically based on department
  const availableCourses = deptFilter !== 'All' && DEPARTMENT_COURSES[deptFilter]
    ? DEPARTMENT_COURSES[deptFilter]
    : Object.values(DEPARTMENT_COURSES).flat();

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (deptFilter !== 'All') params.append('department', deptFilter);
      if (courseFilter !== 'All') params.append('course', courseFilter);
      if (academicYearFilter !== 'All') params.append('academic_year', academicYearFilter);
      if (semFilter !== 'All') params.append('semester', semFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);

      // Pass pagination parameters
      params.append('page', String(currentPage));
      params.append('limit', String(rowsPerPage));

      const res = await apiRequest(`/students?${params.toString()}`);
      if (res.success) {
        setStudents(res.students || []);
        setTotalRecords(res.total !== undefined ? res.total : (res.students?.length || 0));
      }
    } catch (err) {
      console.error('Fetch students error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [deptFilter, courseFilter, academicYearFilter, semFilter, statusFilter, currentPage, rowsPerPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchStudents();
  };

  const handleDeptFilterChange = (e) => {
    setDeptFilter(e.target.value);
    setCourseFilter('All');
    setCurrentPage(1);
  };

  // Toggle Active / Inactive status
  const handleToggleStatus = async (student) => {
    const newStatus = student.status === 'Active' ? 'Inactive' : 'Active';
    try {
      setTogglingId(student.id);
      let res;
      try {
        res = await apiRequest(`/students/${student.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus })
        });
      } catch (patchErr) {
        res = await apiRequest(`/students/${student.id}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: newStatus })
        });
      }

      if (res.success) {
        setStudents(prev =>
          prev.map(s => (s.id === student.id ? { ...s, status: newStatus } : s))
        );
        setActionMsg(`Status of ${student.first_name} ${student.last_name} set to ${newStatus}`);
        setTimeout(() => setActionMsg(''), 3000);
      }
    } catch (err) {
      alert(err.message || 'Failed to update student status');
    } finally {
      setTogglingId(null);
    }
  };

  // Delete handler with confirmation
  const confirmDelete = async () => {
    if (!studentToDelete) return;
    try {
      setDeleting(true);
      const res = await apiRequest(`/students/${studentToDelete.id}`, { method: 'DELETE' });
      if (res.success) {
        setActionMsg(`Student ${studentToDelete.first_name} ${studentToDelete.last_name} deleted successfully.`);
        setTimeout(() => setActionMsg(''), 4000);
        setStudentToDelete(null);
        fetchStudents();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete student record');
    } finally {
      setDeleting(false);
    }
  };

  // Generate Excel (.xlsx) with all student information applying active filters
  const handleExportExcel = async () => {
    try {
      // Fetch all matching records for the current filters without pagination
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (deptFilter !== 'All') params.append('department', deptFilter);
      if (courseFilter !== 'All') params.append('course', courseFilter);
      if (academicYearFilter !== 'All') params.append('academic_year', academicYearFilter);
      if (semFilter !== 'All') params.append('semester', semFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);

      const res = await apiRequest(`/students?${params.toString()}`);
      const exportData = res.students || students;

      if (exportData.length === 0) {
        alert('No student records available to export for the selected criteria.');
        return;
      }

      const excelRows = exportData.map((s, index) => ({
        'Sr. No.': index + 1,
        'Student ID': s.student_id,
        'Roll Number': s.roll_no,
        'Full Name': `${s.first_name} ${s.last_name}`,
        'Department': s.department,
        'Course / Branch': s.course,
        'Academic Year': s.academic_year || '2026-2027',
        'Semester': `Semester ${s.semester}`,
        'Mobile Number': s.phone || 'N/A',
        'Email Address': s.email || 'N/A',
        'Admission Date': s.admission_date ? s.admission_date.split('T')[0] : 'N/A',
        'Residential Address': s.address || 'N/A',
        'Enrollment Status': s.status || 'Active',
        'Fee Status': s.fee_status || 'Pending',
        'Guardian Name': s.guardian_name || 'N/A',
        'Guardian Phone': s.guardian_phone || 'N/A'
      }));

      const worksheet = XLSX.utils.json_to_sheet(excelRows);
      worksheet['!cols'] = [
        { wch: 8 },  // Sr No
        { wch: 16 }, // Student ID
        { wch: 16 }, // Roll No
        { wch: 24 }, // Full Name
        { wch: 34 }, // Department
        { wch: 24 }, // Course
        { wch: 15 }, // Academic Year
        { wch: 14 }, // Semester
        { wch: 16 }, // Mobile
        { wch: 28 }, // Email
        { wch: 15 }, // Admission Date
        { wch: 38 }, // Address
        { wch: 16 }, // Status
        { wch: 15 }, // Fee Status
        { wch: 22 }, // Guardian Name
        { wch: 16 }  // Guardian Phone
      ];

      const workbook = XLSX.utils.book_new();

      // Descriptive Sheet and File Name
      let sheetName = 'Students Register';
      let deptPrefix = 'CMCS_Students';
      if (deptFilter !== 'All') {
        deptPrefix = deptFilter.replace('Department of', '').trim().replace(/\s+/g, '_');
        sheetName = deptPrefix.slice(0, 31);
      }
      if (courseFilter !== 'All') {
        deptPrefix += `_${courseFilter.replace(/\s+/g, '_')}`;
      }

      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      const fileName = `${deptPrefix}_2026-27.xlsx`;
      XLSX.writeFile(workbook, fileName);

      setActionMsg(`Exported ${exportData.length} student records to ${fileName}!`);
      setTimeout(() => setActionMsg(''), 4000);
    } catch (err) {
      alert('Failed to export students: ' + err.message);
    }
  };

  // Pagination computations
  const totalPages = Math.ceil(totalRecords / rowsPerPage) || 1;
  const startRecord = (currentPage - 1) * rowsPerPage + 1;
  const endRecord = Math.min(currentPage * rowsPerPage, totalRecords);

  return (
    <div className="space-y-5">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 font-serif">
            <Users className="w-6 h-6 text-[#0e2340]" />
            Students Management Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            College of Management and Computer Science • Manage, view, edit, search, and export enrolled students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Export in Excel Button */}
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            title="Export filtered records in Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
            <span>Export to Excel (.xlsx)</span>
          </button>

          {canManage && (
            <button
              onClick={onOpenAddStudent}
              className="px-3.5 py-2 bg-[#0e2340] hover:bg-[#1a3860] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              <span>Add New Student</span>
            </button>
          )}
        </div>
      </div>

      {actionMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, roll no, student ID, mobile, or email..."
              className="w-full text-xs pl-9 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-700 focus:outline-none font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#0e2340] text-white text-xs font-bold rounded-xl hover:bg-[#1a3860] transition flex items-center justify-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            Search
          </button>
          {(search || deptFilter !== 'All' || courseFilter !== 'All' || academicYearFilter !== 'All' || semFilter !== 'All' || statusFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDeptFilter('All');
                setCourseFilter('All');
                setAcademicYearFilter('All');
                setSemFilter('All');
                setStatusFilter('All');
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl hover:bg-slate-200 transition"
            >
              Reset Filters
            </button>
          )}
        </form>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-100 text-xs">
          
          {/* Department Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Department
            </label>
            <select
              value={deptFilter}
              onChange={handleDeptFilterChange}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-800 bg-slate-50 font-semibold text-xs focus:ring-2 focus:ring-sky-600 focus:outline-none"
            >
              <option value="All">All Departments</option>
              {Object.keys(DEPARTMENT_COURSES).map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Course Filter (Dynamic) */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Course / Branch
            </label>
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-800 bg-slate-50 font-semibold text-xs focus:ring-2 focus:ring-sky-600 focus:outline-none"
            >
              <option value="All">All Courses</option>
              {availableCourses.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Academic Year Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Academic Year
            </label>
            <select
              value={academicYearFilter}
              onChange={(e) => {
                setAcademicYearFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-800 bg-slate-50 font-semibold text-xs focus:ring-2 focus:ring-sky-600 focus:outline-none font-mono"
            >
              <option value="All">All Academic Years</option>
              <option value="2026-2027">2026-2027</option>
              <option value="2025-2026">2025-2026</option>
              <option value="2024-2025">2024-2025</option>
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Semester
            </label>
            <select
              value={semFilter}
              onChange={(e) => {
                setSemFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-800 bg-slate-50 font-semibold text-xs focus:ring-2 focus:ring-sky-600 focus:outline-none"
            >
              <option value="All">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                <option key={s} value={String(s)}>Semester {s}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Enrollment Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-800 bg-slate-50 font-semibold text-xs focus:ring-2 focus:ring-sky-600 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>

        </div>
      </div>

      {/* Students Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs font-semibold">Loading student records...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="text-sm font-bold text-slate-700">No student records match the selected filters.</p>
            <p className="text-xs text-slate-400 mt-1">Try resetting search keywords or selecting All Departments.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#0e2340] text-slate-200 uppercase text-[10px] font-mono tracking-wider">
                <tr>
                  <th className="py-3 px-3.5">Student Profile</th>
                  <th className="py-3 px-3">Roll & ID</th>
                  <th className="py-3 px-3">Department & Course</th>
                  <th className="py-3 px-2.5">Year & Sem</th>
                  <th className="py-3 px-3">Mobile & Email</th>
                  <th className="py-3 px-3">Admission Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition">
                    
                    {/* Profile */}
                    <td className="py-3 px-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-800 font-bold flex items-center justify-center text-xs border border-sky-200 flex-shrink-0">
                          {student.first_name[0]}{student.last_name[0]}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 leading-snug">
                            {student.first_name} {student.last_name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {student.gender} • {student.blood_group || 'B+'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Roll No & ID */}
                    <td className="py-3 px-3 font-mono">
                      <div className="font-bold text-sky-900">{student.roll_no}</div>
                      <div className="text-[10px] text-slate-400">{student.student_id}</div>
                    </td>

                    {/* Department & Course */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-800 line-clamp-1">{student.course}</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1">{student.department}</div>
                    </td>

                    {/* Year & Sem */}
                    <td className="py-3 px-2.5">
                      <div className="font-mono text-[11px] font-bold text-slate-800">
                        Sem {student.semester}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {student.academic_year || '2026-2027'}
                      </div>
                    </td>

                    {/* Mobile & Email */}
                    <td className="py-3 px-3">
                      <div className="font-mono text-slate-800 text-[11px] font-medium">{student.phone || 'N/A'}</div>
                      <div className="text-slate-400 text-[10px] truncate max-w-[140px]">{student.email || 'N/A'}</div>
                    </td>

                    {/* Admission Date */}
                    <td className="py-3 px-3 text-[11px] text-slate-600 font-mono">
                      {student.admission_date ? student.admission_date.split('T')[0] : 'N/A'}
                    </td>

                    {/* Status Badge with 1-Click Toggle */}
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(student)}
                        disabled={togglingId === student.id}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition shadow-sm ${
                          student.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800 border border-emerald-200'
                            : 'bg-rose-100 text-rose-800 hover:bg-emerald-100 hover:text-emerald-800 border border-rose-200'
                        }`}
                        title="Click to toggle Active / Inactive"
                      >
                        {togglingId === student.id ? (
                          <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                        ) : student.status === 'Active' ? (
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                        ) : (
                          <XCircle className="w-2.5 h-2.5 text-rose-600" />
                        )}
                        <span>{student.status || 'Active'}</span>
                      </button>
                    </td>

                    {/* Actions: View, Edit, ID Card, Delete */}
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onOpenDetails && onOpenDetails(student.id)}
                          className="p-1.5 text-slate-500 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition"
                          title="View Full Student Dossier"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {canManage && (
                          <button
                            onClick={() => onOpenEditStudent && onOpenEditStudent(student)}
                            className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition"
                            title="Edit Student Record"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={() => onOpenIDCard && onOpenIDCard(student)}
                          className="p-1.5 text-slate-500 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition"
                          title="View & Print Student ID Card"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                        </button>

                        {canManage && (
                          <button
                            onClick={() => setStudentToDelete(student)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Student Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-slate-900">{totalRecords > 0 ? startRecord : 0}</strong> to{' '}
              <strong className="text-slate-900">{endRecord}</strong> of{' '}
              <strong className="text-slate-900">{totalRecords}</strong> student records
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">| Per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-0.5 border border-slate-300 rounded bg-white text-xs font-semibold focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          {/* Page Navigator */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="p-1.5 border border-slate-300 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 bg-white border border-slate-300 rounded-lg font-bold font-mono text-slate-800">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-1.5 border border-slate-300 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {studentToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-900 text-center font-serif">
              Confirm Student Deletion
            </h3>
            
            <p className="text-xs text-slate-600 text-center mt-2 leading-relaxed">
              Are you sure you want to permanently delete the academic record for{' '}
              <strong className="text-slate-900">{studentToDelete.first_name} {studentToDelete.last_name}</strong>{' '}
              (Roll No: <span className="font-mono font-bold text-sky-800">{studentToDelete.roll_no}</span>)?
            </p>
            <p className="text-[11px] text-rose-600 text-center mt-1 font-semibold">
              This action cannot be undone and will delete associated records.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? 'Deleting...' : 'Yes, Delete Record'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
