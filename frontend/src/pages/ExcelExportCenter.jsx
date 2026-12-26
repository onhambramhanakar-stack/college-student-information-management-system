import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  Download,
  Building2,
  BookOpen,
  Calendar,
  Layers,
  Filter,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles
} from 'lucide-react';

export default function ExcelExportCenter() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeptName, setSelectedDeptName] = useState('');
  const [selectedCourseName, setSelectedCourseName] = useState('All');
  const [academicYear, setAcademicYear] = useState('All');
  const [semester, setSemester] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [exporting, setExporting] = useState(false);
  const [previewStudents, setPreviewStudents] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch departments and courses
  useEffect(() => {
    async function initData() {
      try {
        setLoading(true);
        const res = await apiRequest('/departments');
        if (res.success && res.departments.length > 0) {
          setDepartments(res.departments);
          setSelectedDeptName(res.departments[0].dept_name);
        }
      } catch (err) {
        console.error('Failed to load departments for export:', err);
      } finally {
        setLoading(false);
      }
    }
    initData();
  }, []);

  const activeDept = departments.find(d => d.dept_name === selectedDeptName) || departments[0];

  // Fetch preview count whenever filters change
  useEffect(() => {
    async function loadPreview() {
      if (!selectedDeptName) return;
      try {
        setPreviewLoading(true);
        const params = new URLSearchParams();
        params.append('department', selectedDeptName);
        if (selectedCourseName !== 'All') params.append('course', selectedCourseName);
        if (academicYear !== 'All') params.append('academic_year', academicYear);
        if (semester !== 'All') params.append('semester', semester);
        if (statusFilter !== 'All') params.append('status', statusFilter);

        const res = await apiRequest(`/students?${params.toString()}`);
        if (res.success) {
          setPreviewStudents(res.students || []);
        }
      } catch (err) {
        console.error('Failed to load preview:', err);
      } finally {
        setPreviewLoading(false);
      }
    }
    loadPreview();
  }, [selectedDeptName, selectedCourseName, academicYear, semester, statusFilter]);

  // Main Excel Export Handler
  const handleExportExcel = () => {
    if (previewStudents.length === 0) {
      alert('No matching student records found for the selected criteria.');
      return;
    }

    try {
      setExporting(true);
      const workbook = XLSX.utils.book_new();

      const formatStudentRow = (s, idx) => ({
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
        'Fee Clearance': s.fee_status || 'Pending',
        'Guardian Name': s.guardian_name || 'N/A',
        'Guardian Phone': s.guardian_phone || 'N/A'
      });

      const colWidths = [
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

      if (selectedCourseName === 'All') {
        // Multi-worksheet export: SEPARATE WORKSHEET FOR EACH COURSE
        const deptCourses = activeDept?.courses || [];
        let createdSheets = 0;

        deptCourses.forEach(course => {
          const courseStudents = previewStudents.filter(s =>
            s.course === course.course_name || s.course === course.course_code ||
            (course.course_code === 'BCA' && s.course.includes('BCA')) ||
            (course.course_code === 'BBA' && s.course.includes('BBA'))
          );

          if (courseStudents.length > 0) {
            const rows = courseStudents.map(formatStudentRow);
            const ws = XLSX.utils.json_to_sheet(rows);
            ws['!cols'] = colWidths;
            const sheetName = (course.course_code || course.course_name).replace(/[:\\\/?*\[\]]/g, '').slice(0, 31);
            XLSX.utils.book_append_sheet(workbook, ws, sheetName);
            createdSheets++;
          }
        });

        // Always ensure a consolidated department sheet
        const allRows = previewStudents.map(formatStudentRow);
        const masterWs = XLSX.utils.json_to_sheet(allRows);
        masterWs['!cols'] = colWidths;
        XLSX.utils.book_append_sheet(workbook, masterWs, 'Consolidated Roster');

      } else {
        // Single course worksheet export
        const rows = previewStudents.map(formatStudentRow);
        const ws = XLSX.utils.json_to_sheet(rows);
        ws['!cols'] = colWidths;
        const sheetName = selectedCourseName.replace(/[:\\\/?*\[\]]/g, '').slice(0, 31);
        XLSX.utils.book_append_sheet(workbook, ws, sheetName);
      }

      // Generate Descriptive Filename:
      // E.g. Computer_Science_2026-27.xlsx or Management_Studies_BBA_2026-27.xlsx
      const deptShort = (activeDept?.dept_name || 'Department')
        .replace('Department of', '')
        .trim()
        .replace(/\s+/g, '_');

      const coursePart = selectedCourseName !== 'All' ? `_${selectedCourseName.replace(/\s+/g, '_')}` : '';
      const semPart = semester !== 'All' ? `_Sem${semester}` : '';
      const yearPart = academicYear !== 'All' ? `_${academicYear.replace(/[^0-9-]/g, '')}` : '_2026-27';

      const filename = `${deptShort}${coursePart}${semPart}${yearPart}.xlsx`;

      XLSX.writeFile(workbook, filename);

      setSuccessMsg(`Successfully generated and downloaded "${filename}" containing ${previewStudents.length} student records.`);
      setTimeout(() => setSuccessMsg(''), 6000);
    } catch (err) {
      alert('Error generating Excel file: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 font-serif">
          <FileSpreadsheet className="w-6 h-6 text-emerald-700" />
          Departmental Excel Export Center (.xlsx)
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          College of Management and Computer Science • Generate structured Excel files per department with separate course worksheets.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Export Configuration Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Filter className="w-4 h-4 text-sky-800" />
            1. Select Department & Export Scope
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose the target department. You can export all courses into a multi-tab workbook or select a specific course.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Department Selection */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-sky-800" />
              Department (Separate Download per Department) *
            </label>
            <select
              value={selectedDeptName}
              onChange={(e) => {
                setSelectedDeptName(e.target.value);
                setSelectedCourseName('All');
              }}
              className="w-full text-xs font-semibold px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-700 focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.dept_name}>
                  {d.dept_name} ({d.dept_code})
                </option>
              ))}
            </select>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Head of Dept: {activeDept?.head_of_department || 'Faculty Office'}
            </span>
          </div>

          {/* Course Scope Selection */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-sky-800" />
              Course Scope *
            </label>
            <select
              value={selectedCourseName}
              onChange={(e) => setSelectedCourseName(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-700 focus:outline-none"
            >
              <option value="All">
                📂 All Courses (Separate worksheet tab for each course)
              </option>
              {activeDept?.courses?.map((c) => (
                <option key={c.id} value={c.course_name}>
                  📄 {c.course_code} — {c.course_name} ({c.enrolled_count || 0} students)
                </option>
              ))}
            </select>
            <span className="text-[11px] text-slate-400 mt-1 block">
              {selectedCourseName === 'All'
                ? 'Creates a multi-sheet .xlsx with a dedicated tab for each course.'
                : 'Exports a dedicated single-course spreadsheet.'}
            </span>
          </div>

        </div>

        {/* 2. Filter Criteria */}
        <div className="pt-2 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-sky-800" />
            2. Apply Academic Year & Semester Filters
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Academic Year */}
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Academic Year
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-700 font-mono"
              >
                <option value="All">All Academic Years</option>
                <option value="2026-2027">2026-2027</option>
                <option value="2025-2026">2025-2026</option>
                <option value="2024-2025">2024-2025</option>
              </select>
            </div>

            {/* Semester */}
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-700"
              >
                <option value="All">All Semesters (1 to 8)</option>
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
                <option value="3">Semester 3</option>
                <option value="4">Semester 4</option>
                <option value="5">Semester 5</option>
                <option value="6">Semester 6</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Enrollment Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-700"
              >
                <option value="All">All Students (Active & Inactive)</option>
                <option value="Active">Active Enrolled Students Only</option>
                <option value="Inactive">Inactive / Suspended Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Export Preview Summary & Action Button */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-2xl">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Records Ready for Export:</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black font-mono bg-emerald-100 text-emerald-800 border border-emerald-200">
                {previewLoading ? '...' : `${previewStudents.length} Students`}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              File structure: Clearly labelled columns, formatted column widths, no sensitive auth data.
            </p>
          </div>

          <button
            onClick={handleExportExcel}
            disabled={exporting || previewStudents.length === 0}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-emerald-200" />
            <span>
              {exporting ? 'Generating Excel...' : 'Generate & Download Excel (.xlsx)'}
            </span>
          </button>
        </div>

      </div>

      {/* Export Format Guide Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-600" />
          Included Fields in Generated Spreadsheet
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600">
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Sr. No. & Student ID</div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Roll Number & Full Name</div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Department & Course</div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Academic Year & Semester</div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Mobile & Email Address</div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Admission Date & Address</div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Enrollment & Fee Status</div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">• Guardian Contact Details</div>
        </div>
      </div>

    </div>
  );
}
