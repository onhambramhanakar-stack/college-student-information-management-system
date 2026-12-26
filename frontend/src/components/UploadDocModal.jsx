import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import { X, FolderUp, FileText, CheckCircle2 } from 'lucide-react';

export default function UploadDocModal({ defaultStudentId = '', onClose, onSuccess }) {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState(defaultStudentId);
  const [documentName, setDocumentName] = useState('');
  const [documentType, setDocumentType] = useState('10th Marksheet');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const docTypes = [
    '10th Marksheet',
    '12th Marksheet',
    'Aadhaar / ID Proof',
    'Transfer Certificate',
    'Caste Certificate',
    'Passport Photo',
    'Migration Certificate',
    'Other'
  ];

  useEffect(() => {
    if (defaultStudentId) {
      setStudentId(defaultStudentId);
    }
  }, [defaultStudentId]);

  useEffect(() => {
    async function loadStudents() {
      try {
        const res = await apiRequest('/students');
        if (res.success) {
          setStudents(res.students);
          if (!studentId && !defaultStudentId && res.students.length > 0) {
            setStudentId(res.students[0].student_id);
          }
        }
      } catch (err) {
        console.error('Error loading students for doc upload:', err);
      }
    }
    loadStudents();
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      if (!documentName) {
        setDocumentName(selected.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a file to upload');
      return;
    }
    if (!studentId) {
      setError('Please select a student');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const data = new FormData();
      data.append('student_id', studentId);
      data.append('document_name', documentName || `${documentType} Record`);
      data.append('document_type', documentType);
      data.append('document', file);

      const res = await apiRequest('/documents/upload', {
        method: 'POST',
        body: data
      });

      if (res.success) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to upload document');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200">
        
        <div className="flex justify-between items-center pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-2">
            <FolderUp className="w-5 h-5 text-sky-600" />
            <h3 className="text-lg font-bold text-slate-800">Upload Student Document (Clerk)</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          
          <div>
            <label className="text-xs font-semibold text-slate-700">Select Student *</label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="mt-1 w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              {students.map(s => (
                <option key={s.student_id} value={s.student_id}>
                  {s.roll_no} - {s.first_name} {s.last_name} ({s.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Document Category / Type *</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="mt-1 w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              {docTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Document Title / Description *</label>
            <input
              type="text"
              required
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="e.g. 10th Standard SSC Board Certificate"
              className="mt-1 w-full text-sm px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          {/* File Upload Box */}
          <div className="p-4 border-2 border-dashed border-sky-300 bg-sky-50/50 rounded-xl text-center">
            <FileText className="w-8 h-8 mx-auto text-sky-600 mb-1" />
            <span className="text-xs font-semibold text-slate-700 block mb-1">
              Select PDF, Scanned Image (JPG/PNG) or DOC
            </span>
            <input
              type="file"
              required
              accept=".pdf,image/*,.doc,.docx"
              onChange={handleFileChange}
              className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-600 file:text-white hover:file:bg-sky-700 cursor-pointer"
            />
            {file && (
              <div className="mt-2 text-xs font-medium text-emerald-700 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Selected: {file.name} ({(file.size / 1024).toFixed(0)} KB)
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-md disabled:opacity-50"
            >
              {submitting ? 'Uploading...' : 'Save & Verify Document'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
