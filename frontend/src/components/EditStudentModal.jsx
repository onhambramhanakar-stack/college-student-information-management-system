import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import { X, Edit3, Save, UserCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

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

export default function EditStudentModal({ student, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    student_id: '',
    roll_no: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    gender: 'Male',
    dob: '2004-05-15',
    blood_group: 'B+',
    department: 'Department of Computer Science',
    course: 'BCA',
    semester: '1',
    academic_year: '2026-2027',
    admission_date: new Date().toISOString().split('T')[0],
    guardian_name: '',
    guardian_phone: '',
    address: '',
    fee_status: 'Pending',
    status: 'Active'
  });

  const [availableCourses, setAvailableCourses] = useState(
    DEPARTMENT_COURSES['Department of Computer Science']
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      const dept = student.department || 'Department of Computer Science';
      const coursesForDept = DEPARTMENT_COURSES[dept] || 
        (Object.keys(DEPARTMENT_COURSES).find(k => k.includes(dept.replace('Department of', '').trim())) 
          ? DEPARTMENT_COURSES[Object.keys(DEPARTMENT_COURSES).find(k => k.includes(dept.replace('Department of', '').trim()))] 
          : DEPARTMENT_COURSES['Department of Computer Science']);

      setAvailableCourses(coursesForDept);

      setFormData({
        student_id: student.student_id || '',
        roll_no: student.roll_no || '',
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        email: student.email || '',
        phone: student.phone || '',
        gender: student.gender || 'Male',
        dob: student.dob ? student.dob.split('T')[0] : '2004-05-15',
        blood_group: student.blood_group || 'B+',
        department: dept,
        course: student.course || (coursesForDept ? coursesForDept[0] : 'BCA'),
        semester: String(student.semester || '1'),
        academic_year: student.academic_year || '2026-2027',
        admission_date: student.admission_date ? student.admission_date.split('T')[0] : new Date().toISOString().split('T')[0],
        guardian_name: student.guardian_name || '',
        guardian_phone: student.guardian_phone || '',
        address: student.address || '',
        fee_status: student.fee_status || 'Pending',
        status: student.status || 'Active'
      });
    }
  }, [student]);

  const handleDepartmentChange = (e) => {
    const newDept = e.target.value;
    const courses = DEPARTMENT_COURSES[newDept] || ['BCA', 'BBA'];
    setAvailableCourses(courses);
    setFormData(prev => ({
      ...prev,
      department: newDept,
      course: courses[0] || ''
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name) {
      setError('First name and last name are required.');
      return;
    }
    if (!formData.roll_no) {
      setError('Roll number is required.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const res = await apiRequest(`/students/${student.id}`, {
        method: 'PUT',
        body: JSON.stringify(formData)
      });

      if (res.success) {
        onSuccess(formData);
        onClose();
      } else {
        setError(res.message || 'Failed to update student.');
      }
    } catch (err) {
      setError(err.message || 'Failed to save student record.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!student) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-2">
            <Edit3 className="w-5 h-5 text-sky-700" />
            <div>
              <h3 className="text-base font-bold text-slate-900 font-serif">
                Edit Student Record
              </h3>
              <p className="text-[11px] text-slate-500">
                Updating record for {student.first_name} {student.last_name} ({student.roll_no})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          
          {/* Identity & Roll */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Student ID
              </label>
              <input
                type="text"
                disabled
                value={formData.student_id}
                className="w-full text-xs font-mono px-3 py-2 bg-slate-200/70 text-slate-600 border border-slate-300 rounded-xl cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Roll Number *
              </label>
              <input
                type="text"
                name="roll_no"
                required
                value={formData.roll_no}
                onChange={handleChange}
                className="w-full text-xs font-mono font-bold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Full Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                First Name *
              </label>
              <input
                type="text"
                name="first_name"
                required
                value={formData.first_name}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Last Name *
              </label>
              <input
                type="text"
                name="last_name"
                required
                value={formData.last_name}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Department & Course (Dynamic Course Dropdown) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-sky-50/50 rounded-xl border border-sky-100">
            <div>
              <label className="text-xs font-bold text-sky-900 block mb-1">
                Department *
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleDepartmentChange}
                className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              >
                {Object.keys(DEPARTMENT_COURSES).map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-sky-900 block mb-1">
                Course (Updates per department) *
              </label>
              <select
                name="course"
                value={formData.course}
                onChange={handleChange}
                className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              >
                {availableCourses.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Academic Year & Semester */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Academic Year *
              </label>
              <select
                name="academic_year"
                value={formData.academic_year}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none font-mono"
              >
                <option value="2026-2027">2026-2027</option>
                <option value="2025-2026">2025-2026</option>
                <option value="2024-2025">2024-2025</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Semester *
              </label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={String(s)}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Admission Date
              </label>
              <input
                type="date"
                name="admission_date"
                value={formData.admission_date}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Status & Fee Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Enrollment Status *
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              >
                <option value="Active">Active Student</option>
                <option value="Inactive">Inactive / Suspended</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Fee Clearance Status
              </label>
              <select
                name="fee_status"
                value={formData.fee_status}
                onChange={handleChange}
                className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              >
                <option value="Paid">Paid (Full Clearance)</option>
                <option value="Partial">Partial Payment</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Residential Address */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Residential Address
            </label>
            <textarea
              name="address"
              rows={2}
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter student residential address"
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
            />
          </div>

          {/* Guardian Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Guardian / Parent Name
              </label>
              <input
                type="text"
                name="guardian_name"
                value={formData.guardian_name}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Guardian Contact Phone
              </label>
              <input
                type="tel"
                name="guardian_phone"
                value={formData.guardian_phone}
                onChange={handleChange}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#0e2340] hover:bg-[#1a3860] text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? 'Saving Changes...' : 'Save Student Changes'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
