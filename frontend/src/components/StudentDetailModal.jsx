import React, { useState, useEffect } from 'react';
import { apiRequest, API_ROOT } from '../api';
import {
  X,
  User,
  FileText,
  Receipt,
  Download,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  Shield,
  Activity
} from 'lucide-react';

export default function StudentDetailModal({ studentId, onClose, onOpenIDCard }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await apiRequest(`/students/${studentId}`);
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Failed to load student details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchDetails();
    }
  }, [studentId]);

  const handleToggleStatus = async () => {
    if (!data?.student) return;
    const newStatus = data.student.status === 'Active' ? 'Inactive' : 'Active';
    try {
      setUpdatingStatus(true);
      const res = await apiRequest(`/students/${data.student.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      if (res.success) {
        setStatusMsg(`Status updated to ${newStatus}`);
        setTimeout(() => setStatusMsg(''), 3000);
        setData(prev => ({
          ...prev,
          student: { ...prev.student, status: newStatus }
        }));
      }
    } catch (err) {
      alert(err.message || 'Failed to update student status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (!studentId) return null;

  const student = data?.student;
  const documents = data?.documents || [];
  const fees = data?.fees || [];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-6 border border-slate-200 min-h-[550px] flex flex-col justify-between">
        
        {/* Modal Header */}
        <div className="flex justify-between items-start pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-sky-100 border-2 border-sky-300 shadow-sm flex-shrink-0">
              <img
                src={
                  student?.photo_url
                    ? `${API_ROOT}${student.photo_url}`
                    : `https://api.dicebear.com/7.x/initials/svg?seed=${student?.first_name || 'Student'}&backgroundColor=0284c7`
                }
                alt="Student"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${student?.first_name || 'Student'}&backgroundColor=0284c7`;
                }}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  {student ? `${student.first_name} ${student.last_name}` : 'Loading student...'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 font-mono">
                  {student?.roll_no}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  student?.status === 'Active'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}>
                  {student?.status}
                </span>
                {student && (
                  <button
                    onClick={handleToggleStatus}
                    disabled={updatingStatus}
                    className="text-[11px] px-2 py-0.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold transition"
                    title="Click to toggle status between Active and Inactive"
                  >
                    {updatingStatus ? 'Updating...' : `Set as ${student.status === 'Active' ? 'Inactive' : 'Active'}`}
                  </button>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-1">
                {student?.course} • {student?.department} • Semester {student?.semester}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {student && (
              <button
                onClick={() => onOpenIDCard(student)}
                className="px-3 py-1.5 bg-sky-600 text-white text-xs font-semibold rounded-xl hover:bg-sky-700 transition"
              >
                View / Print ID Card
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Navigation Tabs inside modal */}
        <div className="flex border-b border-slate-200 mt-4 space-x-2">
          {[
            { id: 'overview', label: 'Overview & All Information', icon: User },
            { id: 'documents', label: `Documents (${documents.length})`, icon: FileText },
            { id: 'fees', label: 'Fee Account & Clearance', icon: Receipt },
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 py-2.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition ${
                  active
                    ? 'border-sky-600 text-sky-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Area */}
        <div className="py-5 flex-1 overflow-y-auto max-h-[420px]">
          {loading ? (
            <div className="flex justify-center items-center py-16 text-slate-400">
              <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && student && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Academic Details */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 pb-1 border-b border-slate-200">
                      Academic & Department Profile
                    </h4>
                    <div className="text-sm space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Student ID / Enrollment:</span>
                        <span className="font-mono font-bold text-slate-900">{student.student_id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Roll Number:</span>
                        <span className="font-mono font-bold text-slate-900">{student.roll_no}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Department:</span>
                        <span className="font-bold text-sky-900">{student.department}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Course / Program:</span>
                        <span className="font-semibold text-slate-800">{student.course}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Current Semester:</span>
                        <span className="font-semibold text-slate-800">Semester {student.semester}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Academic Year:</span>
                        <span className="font-semibold text-slate-800">{student.academic_year}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Admission Date:</span>
                        <span className="font-semibold text-slate-800">{student.admission_date ? student.admission_date.split('T')[0] : 'N/A'}</span>
                      </div>
                      <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                        <span className="text-slate-500">Enrollment Status:</span>
                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                          student.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {student.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Personal & Contact Info */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 pb-1 border-b border-slate-200">
                      Personal, Family & Contact Info
                    </h4>
                    <div className="text-sm space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Gender:</span>
                        <span className="font-semibold text-slate-800">{student.gender || 'Male'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Date of Birth:</span>
                        <span className="font-semibold text-slate-800">{student.dob ? student.dob.split('T')[0] : 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Blood Group:</span>
                        <span className="font-bold text-rose-600">{student.blood_group || 'O+'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Student Email:</span>
                        <span className="font-mono text-xs font-semibold text-sky-800">{student.email || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Student Phone:</span>
                        <span className="font-mono text-xs font-semibold text-slate-800">{student.phone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Guardian Name:</span>
                        <span className="font-semibold text-slate-800">{student.guardian_name || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Guardian Phone:</span>
                        <span className="font-mono text-xs font-semibold text-amber-800">{student.guardian_phone || 'N/A'}</span>
                      </div>
                      <div className="pt-1 border-t border-slate-200">
                        <span className="text-slate-500 block text-xs">Permanent Residential Address:</span>
                        <span className="text-xs font-medium text-slate-700 leading-relaxed block mt-0.5">{student.address || 'Not provided'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: DOCUMENTS */}
              {activeTab === 'documents' && (
                <div>
                  {documents.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <FileText className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">No documents uploaded yet for this student.</p>
                      <p className="text-xs text-slate-500 mt-1">Clerk can upload certificates and marksheets in the Document Center.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {documents.map(doc => (
                        <div key={doc.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                          <div className="flex items-center space-x-3 truncate">
                            <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="truncate">
                              <div className="text-sm font-bold text-slate-800 truncate">{doc.document_name}</div>
                              <div className="text-xs text-slate-500">
                                {doc.document_type} • {(doc.file_size / 1024).toFixed(0)} KB
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 pl-2">
                            {doc.verified ? (
                              <span className="inline-flex items-center text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Verified
                              </span>
                            ) : (
                              <span className="text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                Pending
                              </span>
                            )}
                            <a
                              href={`${API_ROOT}${doc.file_path}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-sky-600 hover:bg-sky-100 rounded-lg transition"
                              title="Download / View"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: FEES */}
              {activeTab === 'fees' && (
                <div className="space-y-3">
                  {fees.length === 0 ? (
                    <p className="text-center py-10 text-slate-400 text-sm">No fee invoices found for this student.</p>
                  ) : (
                    fees.map((fee) => (
                      <div key={fee.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-slate-900">{fee.invoice_no}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              fee.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : fee.status === 'Partial'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}>
                              {fee.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Semester {fee.semester} Tuition & Academic Fees • Due Date: {fee.due_date ? fee.due_date.split('T')[0] : 'N/A'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-slate-800">
                            ₹{Number(fee.paid_amount).toLocaleString('en-IN')} / ₹{Number(fee.total_amount).toLocaleString('en-IN')}
                          </div>
                          <div className="text-xs text-slate-500">
                            {fee.payment_method ? `Via ${fee.payment_method}` : 'Pending payment'}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-200 transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
