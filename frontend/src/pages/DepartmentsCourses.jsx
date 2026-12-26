import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import * as XLSX from 'xlsx';
import {
  Building2,
  BookOpen,
  Users,
  FileSpreadsheet,
  Download,
  GraduationCap,
  ChevronRight,
  Eye,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowLeft
} from 'lucide-react';

export default function DepartmentsCourses({ onOpenDetails, onOpenEditStudent }) {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseStudents, setCourseStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [exporting, setExporting] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/departments');
      if (res.success) {
        setDepartments(res.departments);
        if (res.departments.length > 0 && !selectedDeptId) {
          setSelectedDeptId(res.departments[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const selectedDepartment = departments.find(d => d.id === selectedDeptId) || departments[0];

  // Fetch enrolled students when a course is selected
  const handleSelectCourse = async (course) => {
    setSelectedCourse(course);
    setStudentSearch('');
    try {
      setLoadingStudents(true);
      const res = await apiRequest(`/courses/${encodeURIComponent(course.course_name)}/students`);
      if (res.success) {
        setCourseStudents(res.students);
      }
    } catch (err) {
      console.error('Error fetching course students:', err);
      // Fallback query by student route
      try {
        const fallback = await apiRequest(`/students?course=${encodeURIComponent(course.course_name)}`);
        if (fallback.success) setCourseStudents(fallback.students);
      } catch (e) {
        setCourseStudents([]);
      }
    } finally {
      setLoadingStudents(false);
    }
  };

  // Export single course to Excel
  const exportCourseToExcel = async (course, specificStudents = null) => {
    try {
      let data = specificStudents;
      if (!data) {
        const res = await apiRequest(`/courses/${encodeURIComponent(course.course_name)}/students`);
        data = res.students || [];
      }

      if (data.length === 0) {
        alert(`No enrolled student records found in course ${course.course_name} to export.`);
        return;
      }

      const rows = data.map((s, idx) => ({
        'Sr. No.': idx + 1,
        'Student ID': s.student_id,
        'Roll Number': s.roll_no,
        'Full Name': `${s.first_name} ${s.last_name}`,
        'Department': s.department,
        'Course': s.course,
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

      const worksheet = XLSX.utils.json_to_sheet(rows);
      worksheet['!cols'] = [
        { wch: 8 }, { wch: 16 }, { wch: 16 }, { wch: 24 }, { wch: 32 },
        { wch: 22 }, { wch: 15 }, { wch: 14 }, { wch: 16 }, { wch: 28 },
        { wch: 15 }, { wch: 38 }, { wch: 16 }, { wch: 14 }, { wch: 22 }, { wch: 16 }
      ];

      const workbook = XLSX.utils.book_new();
      const safeSheetName = (course.course_code || course.course_name).replace(/[:\\\/?*\[\]]/g, '').slice(0, 31);
      XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);

      const cleanCourse = (course.course_code || course.course_name).replace(/\s+/g, '_');
      const filename = `${cleanCourse}_Students_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, filename);

      setActionMsg(`Exported ${data.length} students of ${course.course_name} to Excel.`);
      setTimeout(() => setActionMsg(''), 4000);
    } catch (err) {
      alert('Failed to export course records to Excel: ' + err.message);
    }
  };

  // Export Entire Department with a separate worksheet for EACH course
  const exportDepartmentToExcel = async (dept) => {
    try {
      setExporting(true);
      // Fetch all students in this department
      const res = await apiRequest(`/students?department=${encodeURIComponent(dept.dept_name)}`);
      const allStudents = res.students || [];

      if (allStudents.length === 0) {
        alert(`No student records found in ${dept.dept_name} to export.`);
        return;
      }

      const workbook = XLSX.utils.book_new();
      let addedSheetsCount = 0;

      // Group students by course
      dept.courses.forEach(course => {
        const studentsForCourse = allStudents.filter(s => 
          s.course === course.course_name || s.course === course.course_code ||
          (course.course_code === 'BCA' && s.course.includes('BCA')) ||
          (course.course_code === 'BBA' && s.course.includes('BBA'))
        );

        if (studentsForCourse.length > 0) {
          const rows = studentsForCourse.map((s, idx) => ({
            'Sr. No.': idx + 1,
            'Student ID': s.student_id,
            'Roll Number': s.roll_no,
            'Full Name': `${s.first_name} ${s.last_name}`,
            'Department': s.department,
            'Course': s.course,
            'Academic Year': s.academic_year || '2026-2027',
            'Semester': `Semester ${s.semester}`,
            'Mobile Number': s.phone || 'N/A',
            'Email Address': s.email || 'N/A',
            'Admission Date': s.admission_date ? s.admission_date.split('T')[0] : 'N/A',
            'Residential Address': s.address || 'N/A',
            'Enrollment Status': s.status || 'Active',
            'Fee Status': s.fee_status || 'Pending'
          }));

          const ws = XLSX.utils.json_to_sheet(rows);
          ws['!cols'] = [
            { wch: 8 }, { wch: 16 }, { wch: 16 }, { wch: 24 }, { wch: 30 },
            { wch: 20 }, { wch: 15 }, { wch: 14 }, { wch: 16 }, { wch: 28 },
            { wch: 15 }, { wch: 38 }, { wch: 16 }, { wch: 14 }
          ];

          const sheetName = (course.course_code || course.course_name).replace(/[:\\\/?*\[\]]/g, '').slice(0, 31);
          XLSX.utils.book_append_sheet(workbook, ws, sheetName);
          addedSheetsCount++;
        }
      });

      // If courses didn't match cleanly or remaining students exist, add Master Roster sheet
      const allRows = allStudents.map((s, idx) => ({
        'Sr. No.': idx + 1,
        'Student ID': s.student_id,
        'Roll Number': s.roll_no,
        'Full Name': `${s.first_name} ${s.last_name}`,
        'Department': s.department,
        'Course': s.course,
        'Academic Year': s.academic_year || '2026-2027',
        'Semester': `Semester ${s.semester}`,
        'Mobile Number': s.phone || 'N/A',
        'Email Address': s.email || 'N/A',
        'Admission Date': s.admission_date ? s.admission_date.split('T')[0] : 'N/A',
        'Enrollment Status': s.status || 'Active',
        'Fee Status': s.fee_status || 'Pending'
      }));

      const masterWs = XLSX.utils.json_to_sheet(allRows);
      masterWs['!cols'] = [
        { wch: 8 }, { wch: 16 }, { wch: 16 }, { wch: 24 }, { wch: 30 },
        { wch: 20 }, { wch: 15 }, { wch: 14 }, { wch: 16 }, { wch: 28 },
        { wch: 15 }, { wch: 16 }, { wch: 14 }
      ];
      XLSX.utils.book_append_sheet(workbook, masterWs, 'All Dept Students');

      // Descriptive filename, e.g. Computer_Science_2026-27.xlsx
      const cleanDeptName = dept.dept_name.replace('Department of', '').trim().replace(/\s+/g, '_');
      const filename = `${cleanDeptName}_2026-27.xlsx`;
      XLSX.writeFile(workbook, filename);

      setActionMsg(`Successfully exported ${allStudents.length} students across courses in ${filename}!`);
      setTimeout(() => setActionMsg(''), 5000);
    } catch (err) {
      alert('Failed to export department to Excel: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  const filteredCourseStudents = courseStudents.filter(s => {
    if (!studentSearch.trim()) return true;
    const q = studentSearch.toLowerCase();
    return (
      s.first_name?.toLowerCase().includes(q) ||
      s.last_name?.toLowerCase().includes(q) ||
      s.roll_no?.toLowerCase().includes(q) ||
      s.student_id?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-sm font-semibold">Loading College Departments & Courses...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 font-serif">
            <Building2 className="w-6 h-6 text-[#0e2340]" />
            Departments & Course Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            College of Management and Computer Science • View departments, course offerings, and enrolled students.
          </p>
        </div>

        {selectedDepartment && (
          <button
            onClick={() => exportDepartmentToExcel(selectedDepartment)}
            disabled={exporting}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2 disabled:opacity-50"
            title="Download multi-sheet Excel workbook for this department"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
            <span>{exporting ? 'Generating Excel...' : `Export ${selectedDepartment.dept_code} Department (.xlsx)`}</span>
          </button>
        )}
      </div>

      {actionMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Department Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {departments.map((dept) => {
          const isSelected = dept.id === selectedDeptId;
          return (
            <div
              key={dept.id}
              onClick={() => {
                setSelectedDeptId(dept.id);
                setSelectedCourse(null);
                setCourseStudents([]);
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer relative shadow-sm ${
                isSelected
                  ? 'bg-[#0e2340] text-white border-[#0e2340] shadow-md ring-2 ring-sky-500/40'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:shadow'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-black font-mono px-2 py-0.5 rounded uppercase tracking-wider ${
                  isSelected ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-700'
                }`}>
                  {dept.dept_code}
                </span>
                <span className={`text-xs font-bold ${isSelected ? 'text-sky-200' : 'text-slate-500'}`}>
                  Estd. {dept.established_year || 2012}
                </span>
              </div>

              <h3 className={`font-bold text-sm leading-snug line-clamp-1 ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                {dept.dept_name}
              </h3>
              
              <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-slate-200/20">
                <span className={`flex items-center gap-1 ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>
                  <BookOpen className="w-3.5 h-3.5 opacity-80" />
                  {dept.total_courses} Courses
                </span>
                <span className={`font-bold font-mono ${isSelected ? 'text-amber-300' : 'text-emerald-700'}`}>
                  {dept.total_students} Enrolled
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Department Overview Banner */}
      {selectedDepartment && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-sky-100 text-sky-800 border border-sky-200">
                  {selectedDepartment.dept_code}
                </span>
                <h3 className="text-lg font-bold text-slate-900 font-serif">
                  {selectedDepartment.dept_name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                {selectedDepartment.description}
              </p>
            </div>

            <div className="text-right flex-shrink-0 text-xs">
              <span className="text-slate-400 block text-[11px]">Head of Department</span>
              <strong className="text-slate-800 text-sm">{selectedDepartment.head_of_department}</strong>
            </div>
          </div>

          {/* Courses Belonging to This Department */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-sky-700" />
                Courses in {selectedDepartment.dept_name} ({selectedDepartment.courses?.length || 0})
              </h4>
              <span className="text-[11px] text-slate-400">Click a course card to view its enrolled students</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {selectedDepartment.courses?.map((course) => {
                const isCourseSelected = selectedCourse?.id === course.id;
                return (
                  <div
                    key={course.id}
                    onClick={() => handleSelectCourse(course)}
                    className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                      isCourseSelected
                        ? 'bg-sky-50/80 border-sky-400 ring-2 ring-sky-300 shadow-sm'
                        : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-black font-mono text-sky-900 bg-sky-100 px-2 py-0.5 rounded">
                          {course.course_code}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-full">
                          {course.degree_type}
                        </span>
                      </div>

                      <h5 className="font-bold text-xs text-slate-900 line-clamp-1 mt-1">
                        {course.course_name}
                      </h5>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {course.description || `${course.duration_years} Years • ${course.total_semesters} Semesters`}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-700 font-mono text-[11px]">
                        {course.enrolled_count || 0} Students
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            exportCourseToExcel(course);
                          }}
                          className="p-1 hover:bg-white text-emerald-700 rounded transition"
                          title={`Export ${course.course_code} to Excel`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <ChevronRight className={`w-4 h-4 transition ${isCourseSelected ? 'text-sky-700 translate-x-0.5' : 'text-slate-400'}`} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Enrolled Students in Selected Course */}
      {selectedCourse && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold bg-[#0e2340] text-white px-2.5 py-0.5 rounded">
                  {selectedCourse.course_code}
                </span>
                <h3 className="text-base font-bold text-slate-900 font-serif">
                  Enrolled Students in {selectedCourse.course_name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing all active student dossiers enrolled in this course.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => exportCourseToExcel(selectedCourse, courseStudents)}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
                <span>Export Course (.xlsx)</span>
              </button>

              <button
                onClick={() => setSelectedCourse(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
              >
                Close View
              </button>
            </div>
          </div>

          {/* Student Search within course */}
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search students by name, roll no, student ID..."
                className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-700 font-mono"
              />
            </div>
            <span className="text-slate-500 text-xs font-semibold">
              Showing {filteredCourseStudents.length} of {courseStudents.length} Students
            </span>
          </div>

          {/* Enrolled Students Table */}
          {loadingStudents ? (
            <div className="p-8 text-center text-slate-500">
              <div className="w-6 h-6 border-3 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <span className="text-xs">Fetching enrolled students...</span>
            </div>
          ) : filteredCourseStudents.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <Users className="w-8 h-8 mx-auto mb-1 opacity-40 text-slate-500" />
              <p className="text-xs font-semibold">No students currently enrolled in this course.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Clerks can register students to this course from Student Management.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100/90 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Student Profile</th>
                    <th className="py-2.5 px-3">Roll No & ID</th>
                    <th className="py-2.5 px-3">Academic Year</th>
                    <th className="py-2.5 px-3">Semester</th>
                    <th className="py-2.5 px-3">Mobile & Email</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {filteredCourseStudents.map((stu) => (
                    <tr key={stu.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">{stu.first_name} {stu.last_name}</div>
                        <div className="text-[11px] text-slate-400">{stu.gender} • Blood Group: {stu.blood_group}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        <div className="font-bold text-sky-900">{stu.roll_no}</div>
                        <div className="text-[10px] text-slate-400">{stu.student_id}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        {stu.academic_year || '2025-2026'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 bg-slate-100 rounded font-bold text-slate-800 text-[11px]">
                          Sem {stu.semester}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[11px]">
                        <div>{stu.phone || 'N/A'}</div>
                        <div className="text-slate-400 text-[10px] truncate max-w-[140px]">{stu.email || 'N/A'}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          stu.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {stu.status || 'Active'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right space-x-1">
                        <button
                          onClick={() => onOpenDetails && onOpenDetails(stu.id)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                          title="View Full Student Dossier"
                        >
                          View
                        </button>
                        {onOpenEditStudent && (
                          <button
                            onClick={() => onOpenEditStudent(stu)}
                            className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-lg text-xs font-semibold transition"
                            title="Edit Student Record"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
