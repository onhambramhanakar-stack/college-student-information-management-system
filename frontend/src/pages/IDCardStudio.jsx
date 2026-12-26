import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import IDCardModal from '../components/IDCardModal';
import { CreditCard, Search, Printer, QrCode, ShieldCheck, User } from 'lucide-react';

export default function IDCardStudio({ onSelectStudent }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedForModal, setSelectedForModal] = useState(null);

  useEffect(() => {
    async function loadStudents() {
      try {
        setLoading(true);
        const res = await apiRequest('/students');
        if (res.success) {
          setStudents(res.students);
          if (res.students.length > 0 && !selectedForModal) {
            // Can show first student as preview if desired
          }
        }
      } catch (err) {
        console.error('Error loading students for ID studio:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStudents();
  }, []);

  const filtered = students.filter(s => {
    const term = search.toLowerCase();
    return (
      s.first_name?.toLowerCase().includes(term) ||
      s.last_name?.toLowerCase().includes(term) ||
      s.roll_no?.toLowerCase().includes(term) ||
      s.student_id?.toLowerCase().includes(term) ||
      s.department?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-5">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-sky-600" />
            Student ID Card & Dynamic QR Studio
          </h2>
          <p className="text-xs text-slate-500">
            Generate, preview, and print official student ID cards with dynamic scannable verification QR codes.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Standard CR80 Printable Format
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student to print ID Card (by name, roll no, department)..."
            className="w-full text-xs pl-9 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>
        <span className="text-xs text-slate-400 font-medium">
          Showing {filtered.length} students
        </span>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(student => (
            <div
              key={student.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-[10px] font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded">
                    {student.student_id}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    Sem {student.semester}
                  </span>
                </div>

                <div className="flex items-center space-x-3 my-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${student.first_name}+${student.last_name}&backgroundColor=0284c7`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {student.first_name} {student.last_name}
                    </h4>
                    <p className="text-xs font-mono font-semibold text-slate-600">{student.roll_no}</p>
                    <p className="text-[11px] text-slate-400">{student.department}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] flex justify-between text-slate-600">
                  <span>Course: <strong>{student.course}</strong></span>
                  <span>Blood: <strong className="text-rose-600">{student.blood_group || 'O+'}</strong></span>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setSelectedForModal(student)}
                  className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Generate & Print ID Card
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Render ID Card Modal when selected */}
      {selectedForModal && (
        <IDCardModal
          student={selectedForModal}
          onClose={() => setSelectedForModal(null)}
        />
      )}

    </div>
  );
}
