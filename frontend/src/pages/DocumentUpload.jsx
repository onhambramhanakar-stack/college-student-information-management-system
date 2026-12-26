import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, API_ROOT } from '../api';
import {
  FolderUp,
  FileText,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Upload,
  Plus,
  ExternalLink,
  Users,
  Eye,
  X,
  FileCheck2,
  Clock,
  ShieldCheck,
  FileSpreadsheet
} from 'lucide-react';

export default function DocumentUpload({ onOpenUploadDoc }) {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState('students'); // 'students' or 'files'
  const [students, setStudents] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters for Students view
  const [studentSearch, setStudentSearch] = useState('');
  const [studentDeptFilter, setStudentDeptFilter] = useState('All');
  const [studentStatusFilter, setStudentStatusFilter] = useState('All'); // 'All', 'Complete', 'Pending', 'Missing'

  // Filters for Files view
  const [fileSearch, setFileSearch] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('All');
  const [verifiedFilter, setVerifiedFilter] = useState('All');

  // Selected student for detailed document viewer modal
  const [selectedStudentForDocs, setSelectedStudentForDocs] = useState(null);

  const currentRole = user?.role || 'clerk';
  const canManage = currentRole === 'admin' || currentRole === 'clerk';

  const loadData = async () => {
    try {
      setLoading(true);
      const [stuRes, docRes] = await Promise.all([
        apiRequest('/students'),
        apiRequest('/documents')
      ]);

      if (stuRes.success) setStudents(stuRes.students);
      if (docRes.success) setDocuments(docRes.documents);
    } catch (err) {
      console.error('Error loading documents and students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleVerify = async (doc) => {
    try {
      const res = await apiRequest(`/documents/${doc.id}/verify`, {
        method: 'PUT',
        body: JSON.stringify({ verified: !doc.verified })
      });
      if (res.success) {
        // Refresh local documents list
        setDocuments((prev) =>
          prev.map((d) => (d.id === doc.id ? { ...d, verified: !doc.verified } : d))
        );
        // Also update selected student documents if open
        if (selectedStudentForDocs) {
          setSelectedStudentForDocs((prev) => ({
            ...prev,
            docs: prev.docs.map((d) => (d.id === doc.id ? { ...d, verified: !doc.verified } : d))
          }));
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to update verification status');
    }
  };

  const handleDeleteDoc = async (doc) => {
    if (!window.confirm(`Permanently delete document: "${doc.document_name}"?`)) {
      return;
    }
    try {
      const res = await apiRequest(`/documents/${doc.id}`, { method: 'DELETE' });
      if (res.success) {
        setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
        if (selectedStudentForDocs) {
          setSelectedStudentForDocs((prev) => ({
            ...prev,
            docs: prev.docs.filter((d) => d.id !== doc.id)
          }));
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to delete document');
    }
  };

  // Build mapped student records with their documents
  const studentDocMap = {};
  documents.forEach((doc) => {
    if (!studentDocMap[doc.student_id]) {
      studentDocMap[doc.student_id] = [];
    }
    studentDocMap[doc.student_id].push(doc);
  });

  const enrichedStudents = students.map((s) => {
    const docs = studentDocMap[s.student_id] || [];
    const verifiedCount = docs.filter((d) => d.verified).length;
    let docStatus = 'Missing';
    if (docs.length > 0) {
      docStatus = verifiedCount === docs.length ? 'Complete' : 'Pending';
    }
    return {
      ...s,
      docs,
      docCount: docs.length,
      verifiedCount,
      docStatus
    };
  });

  // Filter enriched students
  const filteredStudents = enrichedStudents.filter((s) => {
    if (studentDeptFilter !== 'All') {
      const cleanDept = studentDeptFilter.trim();
      const prefix = cleanDept.split('&')[0].trim();
      if (!s.department?.includes(prefix)) return false;
    }

    if (studentStatusFilter !== 'All') {
      if (studentStatusFilter === 'Complete' && s.docStatus !== 'Complete') return false;
      if (studentStatusFilter === 'Pending' && s.docStatus !== 'Pending') return false;
      if (studentStatusFilter === 'Missing' && s.docStatus !== 'Missing') return false;
    }

    if (studentSearch) {
      const term = studentSearch.toLowerCase();
      const match =
        s.first_name?.toLowerCase().includes(term) ||
        s.last_name?.toLowerCase().includes(term) ||
        s.roll_no?.toLowerCase().includes(term) ||
        s.student_id?.toLowerCase().includes(term);
      if (!match) return false;
    }

    return true;
  });

  // Filter raw files
  const filteredFiles = documents.filter((doc) => {
    if (docTypeFilter !== 'All' && doc.document_type !== docTypeFilter) return false;
    if (verifiedFilter !== 'All') {
      const isVer = verifiedFilter === 'Verified';
      if (Boolean(doc.verified) !== isVer) return false;
    }
    if (fileSearch) {
      const term = fileSearch.toLowerCase();
      const match =
        doc.document_name?.toLowerCase().includes(term) ||
        doc.file_name?.toLowerCase().includes(term) ||
        doc.student_id?.toLowerCase().includes(term) ||
        doc.first_name?.toLowerCase().includes(term) ||
        doc.last_name?.toLowerCase().includes(term) ||
        doc.roll_no?.toLowerCase().includes(term);
      if (!match) return false;
    }
    return true;
  });

  // Key metrics
  const totalStudentsCount = students.length;
  const completeDocsCount = enrichedStudents.filter((s) => s.docStatus === 'Complete').length;
  const pendingDocsCount = enrichedStudents.filter((s) => s.docStatus === 'Pending').length;
  const missingDocsCount = enrichedStudents.filter((s) => s.docStatus === 'Missing').length;
  const totalVerifiedFiles = documents.filter((d) => d.verified).length;

  return (
    <div className="space-y-6">
      
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FolderUp className="w-6 h-6 text-sky-700" />
            Student Document Center & Attestation
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Archival repository for marksheets, government certificates, identity proofs, and registrar verification.
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => onOpenUploadDoc()}
            className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Upload Student Document
          </button>
        )}
      </div>

      {/* 2. Optimized Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Students */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Students</div>
            <div className="text-xl font-extrabold text-slate-900 font-mono">{totalStudentsCount}</div>
            <div className="text-[10px] text-slate-400">Enrolled rosters</div>
          </div>
        </div>

        {/* Complete & Verified */}
        <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Verified Records</div>
            <div className="text-xl font-extrabold text-emerald-700 font-mono">{completeDocsCount}</div>
            <div className="text-[10px] text-emerald-600 font-medium">Attestation complete</div>
          </div>
        </div>

        {/* Pending Verification */}
        <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pending Verification</div>
            <div className="text-xl font-extrabold text-amber-700 font-mono">{pendingDocsCount}</div>
            <div className="text-[10px] text-amber-600 font-medium">Needs clerk verification</div>
          </div>
        </div>

        {/* Missing Documents */}
        <div className="bg-white p-4 rounded-xl border border-rose-100 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Missing Documents</div>
            <div className="text-xl font-extrabold text-rose-600 font-mono">{missingDocsCount}</div>
            <div className="text-[10px] text-rose-500 font-medium">0 files uploaded</div>
          </div>
        </div>

      </div>

      {/* 3. View Switcher Tabs (Students View vs All Files View) */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          
          <button
            type="button"
            onClick={() => setActiveView('students')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeView === 'students'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Student Document List</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              activeView === 'students' ? 'bg-sky-900 text-white' : 'bg-slate-100 text-slate-700'
            }`}>
              {students.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('files')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeView === 'files'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>All Uploaded Files</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              activeView === 'files' ? 'bg-sky-900 text-white' : 'bg-slate-100 text-slate-700'
            }`}>
              {documents.length}
            </span>
          </button>

        </div>

        <span className="text-xs text-slate-500 hidden sm:inline">
          {activeView === 'students' ? 'Organized by Student Dossier' : 'Master File Repository'}
        </span>
      </div>

      {/* 4A. VIEW 1: STUDENT DOCUMENT LIST */}
      {activeView === 'students' && (
        <div className="space-y-4">
          
          {/* Filters for Student List */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search student by name, roll number, or student ID..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-600 focus:outline-none"
                />
              </div>

              {/* Department Filter */}
              <select
                value={studentDeptFilter}
                onChange={(e) => setStudentDeptFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                <option value="All">All Departments</option>
                <option value="Computer Science & Engg">Computer Science & Engg</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Telecom">Electronics & Telecom</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
              </select>
            </div>

            {/* Document Status Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="font-semibold text-slate-500 mr-1">Verification Status:</span>
              {[
                { id: 'All', label: 'All Students' },
                { id: 'Complete', label: 'Verified & Complete' },
                { id: 'Pending', label: 'Pending Verification' },
                { id: 'Missing', label: 'No Documents Uploaded' }
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStudentStatusFilter(st.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    studentStatusFilter === st.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Student Table with Document Status */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="py-20 flex flex-col justify-center items-center">
                <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-xs text-slate-500 font-medium">Loading student document dossiers...</p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs space-y-1">
                <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-slate-600">No students found matching your filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-3.5">Roll No & ID</th>
                      <th className="p-3.5">Student Name</th>
                      <th className="p-3.5">Department & Semester</th>
                      <th className="p-3.5">Uploaded Documents</th>
                      <th className="p-3.5 text-center">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((s) => (
                      <tr key={s.student_id} className="hover:bg-slate-50/80 transition">
                        
                        {/* Roll No */}
                        <td className="p-3.5 font-mono">
                          <div className="font-bold text-slate-900">{s.roll_no}</div>
                          <div className="text-[10px] text-slate-400">{s.student_id}</div>
                        </td>

                        {/* Name */}
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900 text-sm">
                            {s.first_name} {s.last_name}
                          </div>
                          <div className="text-[10px] text-slate-400">{s.email || 'No email registered'}</div>
                        </td>

                        {/* Department */}
                        <td className="p-3.5">
                          <span className="font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                            {s.department}
                          </span>
                          <span className="text-[10px] text-slate-500 block mt-0.5">Sem {s.semester} • {s.course}</span>
                        </td>

                        {/* Document Badges */}
                        <td className="p-3.5">
                          {s.docs.length === 0 ? (
                            <span className="text-slate-400 text-xs italic">No documents attached yet</span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5 max-w-sm">
                              {s.docs.map((d) => (
                                <span
                                  key={d.id}
                                  title={`${d.document_name} (${d.verified ? 'Verified' : 'Pending'})`}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${
                                    d.verified
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                      : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}
                                >
                                  {d.verified ? '✓' : '⏱'} {d.document_type}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        {/* Status */}
                        <td className="p-3.5 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              s.docStatus === 'Complete'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : s.docStatus === 'Pending'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {s.docStatus === 'Complete'
                              ? `Verified (${s.verifiedCount}/${s.docCount})`
                              : s.docStatus === 'Pending'
                              ? `Pending (${s.verifiedCount}/${s.docCount})`
                              : '0 Uploaded'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          
                          {/* View Documents Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedStudentForDocs(s)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 border border-slate-300 shadow-sm"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-600" />
                            View Docs ({s.docCount})
                          </button>

                          {/* Upload for this student */}
                          {canManage && (
                            <button
                              type="button"
                              onClick={() => onOpenUploadDoc(s.student_id)}
                              className="px-2.5 py-1.5 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-xs font-bold transition inline-flex items-center gap-1 shadow-sm"
                              title={`Upload document for ${s.first_name}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Upload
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

        </div>
      )}

      {/* 4B. VIEW 2: ALL UPLOADED FILES TABLE */}
      {activeView === 'files' && (
        <div className="space-y-4">
          
          {/* File Repository Filters */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs w-full sm:w-auto">
              <span className="font-semibold text-slate-600 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                Category:
              </span>
              <select
                value={docTypeFilter}
                onChange={(e) => setDocTypeFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 bg-white font-medium text-xs focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="10th Marksheet">10th Marksheet</option>
                <option value="12th Marksheet">12th Marksheet</option>
                <option value="Aadhaar / ID Proof">Aadhaar / ID Proof</option>
                <option value="Transfer Certificate">Transfer Certificate</option>
                <option value="Caste Certificate">Caste Certificate</option>
                <option value="Passport Photo">Passport Photo</option>
              </select>

              <select
                value={verifiedFilter}
                onChange={(e) => setVerifiedFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 bg-white font-medium text-xs focus:outline-none"
              >
                <option value="All">All Status</option>
                <option value="Verified">Verified Only</option>
                <option value="Pending">Pending Only</option>
              </select>
            </div>

            <div className="w-full sm:w-72">
              <input
                type="text"
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
                placeholder="Search by file, title, student..."
                className="w-full text-xs px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Files Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {filteredFiles.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">No documents found matching filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <th className="p-3">Document Title</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Enrolled Student</th>
                      <th className="p-3">File Size</th>
                      <th className="p-3 text-center">Attestation Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredFiles.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50/80 transition">
                        
                        <td className="p-3">
                          <div className="flex items-center space-x-2.5">
                            <div className="w-7 h-7 rounded bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{doc.document_name}</div>
                              <div className="text-[10px] font-mono text-slate-400">{doc.file_name}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-3">
                          <span className="font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                            {doc.document_type}
                          </span>
                        </td>

                        <td className="p-3">
                          <div className="font-bold text-slate-800">{doc.first_name} {doc.last_name}</div>
                          <div className="font-mono text-slate-500 text-[10px]">
                            Roll: {doc.roll_no} • {doc.student_id}
                          </div>
                        </td>

                        <td className="p-3 text-slate-500 font-mono">
                          {(doc.file_size / 1024).toFixed(0)} KB
                        </td>

                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleVerify(doc)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition border ${
                              doc.verified
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                            }`}
                            title="Click to toggle verification status"
                          >
                            {doc.verified ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {doc.verified ? 'Verified' : 'Pending'}
                          </button>
                        </td>

                        <td className="p-3 text-right space-x-1 whitespace-nowrap">
                          {doc.file_path && (
                            <button
                              type="button"
                              onClick={() => window.open(`${API_ROOT}${doc.file_path}`, '_blank')}
                              className="p-1.5 text-sky-700 hover:bg-sky-50 rounded-lg transition inline-flex items-center"
                              title="View Document"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                          )}
                          {canManage && (
                            <button
                              type="button"
                              onClick={() => handleDeleteDoc(doc)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition inline-flex items-center"
                              title="Delete file"
                            >
                              <Trash2 className="w-4 h-4" />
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

        </div>
      )}

      {/* 5. Student Documents Detail Modal */}
      {selectedStudentForDocs && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-slate-200 animate-in fade-in">
            
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-900 text-white flex items-center justify-center font-bold text-lg">
                  {selectedStudentForDocs.first_name[0]}{selectedStudentForDocs.last_name[0]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {selectedStudentForDocs.first_name} {selectedStudentForDocs.last_name}
                  </h3>
                  <div className="text-xs text-slate-500 font-mono">
                    Roll: <strong className="text-slate-800">{selectedStudentForDocs.roll_no}</strong> • ID: {selectedStudentForDocs.student_id} • {selectedStudentForDocs.department}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {canManage && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedStudentForDocs.student_id;
                      setSelectedStudentForDocs(null);
                      onOpenUploadDoc(id);
                    }}
                    className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Upload File
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedStudentForDocs(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Count Overview */}
            <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600">
                Uploaded Records: <strong>{selectedStudentForDocs.docs.length}</strong>
              </span>
              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${
                selectedStudentForDocs.docs.length > 0 && selectedStudentForDocs.docs.every(d => d.verified)
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-amber-100 text-amber-800 border-amber-300'
              }`}>
                {selectedStudentForDocs.docs.length > 0 && selectedStudentForDocs.docs.every(d => d.verified)
                  ? 'All Documents Verified'
                  : `${selectedStudentForDocs.docs.filter(d => d.verified).length} of ${selectedStudentForDocs.docs.length} Verified`}
              </span>
            </div>

            {/* Documents List */}
            <div className="mt-4 space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {selectedStudentForDocs.docs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-600">No documents have been uploaded for this student yet.</p>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => {
                        const id = selectedStudentForDocs.student_id;
                        setSelectedStudentForDocs(null);
                        onOpenUploadDoc(id);
                      }}
                      className="mt-3 px-3 py-1.5 bg-sky-700 text-white font-bold rounded-lg text-xs"
                    >
                      + Upload First Document
                    </button>
                  )}
                </div>
              ) : (
                selectedStudentForDocs.docs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between hover:border-sky-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-xs">{doc.document_name}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {doc.document_type} • {(doc.file_size / 1024).toFixed(0)} KB • {doc.file_name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Verify Toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleVerify(doc)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                          doc.verified
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        {doc.verified ? '✓ Verified' : '⏱ Mark Verified'}
                      </button>

                      {/* View File */}
                      {doc.file_path && (
                        <button
                          type="button"
                          onClick={() => window.open(`${API_ROOT}${doc.file_path}`, '_blank')}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition"
                          title="Open / View Document"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Delete File */}
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="mt-5 pt-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStudentForDocs(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
