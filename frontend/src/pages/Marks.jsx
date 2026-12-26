import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import { Award, Plus, Search, Filter, CheckCircle2 } from 'lucide-react';

export default function Marks() {
  const [marksList, setMarksList] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    student_id: '',
    subject: 'Database Management Systems',
    exam_type: 'Mid Term',
    max_marks: 100,
    obtained_marks: '',
    semester: 4,
    remarks: 'Good progress'
  });

  const fetchMarks = async () => {
    try {
      setLoading(true);
      const [marksRes, stuRes] = await Promise.all([
        apiRequest('/marks'),
        apiRequest('/students')
      ]);
      if (marksRes.success) setMarksList(marksRes.marks);
      if (stuRes.success) {
        setStudents(stuRes.students);
        if (stuRes.students.length > 0 && !formData.student_id) {
          setFormData(prev => ({ ...prev, student_id: stuRes.students[0].student_id }));
        }
      }
    } catch (err) {
      console.error('Fetch marks error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarks();
  }, []);

  const handleAddMarks = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/marks', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      if (res.success) {
        setShowAddModal(false);
        fetchMarks();
      }
    } catch (err) {
      alert(err.message || 'Failed to submit marks');
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-500" />
            Marks & Academic Grading
          </h2>
          <p className="text-xs text-slate-500">
            Record internal assessments, mid-term examinations, and final grades.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Enter Student Marks
        </button>
      </div>

      {/* Marks Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center items-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <th className="p-3.5">Student</th>
                <th className="p-3.5">Subject</th>
                <th className="p-3.5">Exam Category</th>
                <th className="p-3.5">Marks Obtained</th>
                <th className="p-3.5">Percentage & Grade</th>
                <th className="p-3.5">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {marksList.map(m => {
                const pct = ((m.obtained_marks / m.max_marks) * 100).toFixed(1);
                const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 40 ? 'C' : 'F';

                return (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{m.first_name} {m.last_name}</div>
                      <div className="font-mono text-slate-500 text-[10px]">{m.roll_no} • Sem {m.semester}</div>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-800">{m.subject}</td>
                    <td className="p-3.5 text-slate-600">{m.exam_type}</td>
                    <td className="p-3.5 font-mono font-bold text-sky-700">
                      {m.obtained_marks} / {m.max_marks}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800">{pct}%</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          grade.startsWith('A')
                            ? 'bg-emerald-100 text-emerald-800'
                            : grade.startsWith('B')
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          Grade {grade}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-500 italic">{m.remarks || 'Satisfactory'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Marks Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Enter Academic Marks</h3>
            <form onSubmit={handleAddMarks} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Student *</label>
                <select
                  value={formData.student_id}
                  onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  {students.map(s => (
                    <option key={s.student_id} value={s.student_id}>
                      {s.roll_no} - {s.first_name} {s.last_name} ({s.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Exam Type</label>
                  <select
                    value={formData.exam_type}
                    onChange={(e) => setFormData({ ...formData, exam_type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option>Internal 1</option>
                    <option>Internal 2</option>
                    <option>Mid Term</option>
                    <option>Final Semester</option>
                    <option>Practical</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Semester</label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                      <option key={s} value={s}>Sem {s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Max Marks</label>
                  <input
                    type="number"
                    value={formData.max_marks}
                    onChange={(e) => setFormData({ ...formData, max_marks: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Obtained Marks *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formData.obtained_marks}
                    onChange={(e) => setFormData({ ...formData, obtained_marks: e.target.value })}
                    placeholder="e.g. 85.5"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Teacher Remarks</label>
                <input
                  type="text"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="e.g. Excellent grasp of relational algebra"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600"
                >
                  Save Marks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
