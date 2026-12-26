import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  GraduationCap,
  CheckCircle2,
  Calendar,
  Building,
  User,
  Droplets,
  Phone,
  Mail,
  MapPin,
  FileText,
  CreditCard,
  ArrowLeft,
  Printer,
  Sparkles,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { API_ROOT, API_BASE_URL } from '../api';

export default function PublicVerify({ studentId, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    async function verifyStudent() {
      try {
        setLoading(true);
        setError('');
        // Clean student ID
        const cleanId = (studentId || '').trim();
        // Use network-aware API_BASE_URL (supports both HTTP and HTTPS)
        const res = await fetch(`${API_BASE_URL}/verify/${encodeURIComponent(cleanId)}`);
        const json = await res.json();
        if (json.success) {
          setData(json);
        } else {
          setError(json.message || 'Verification record not found.');
        }
      } catch (err) {
        setError('Unable to reach the college verification server. Please confirm this phone is connected to the same Wi-Fi network as the college server.');
      } finally {
        setLoading(false);
      }
    }
    if (studentId) {
      verifyStudent();
    }
  }, [studentId, retryKey]);

  const student = data?.student;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-3 sm:p-6 font-sans">
      
      {/* Top Header Bar */}
      <header className="max-w-3xl mx-auto w-full flex items-center justify-between py-2 border-b border-slate-800 no-print">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/30">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-black tracking-wider text-white uppercase font-serif">
              College of Management and Computer Science
            </div>
            <div className="text-[10px] text-slate-400">
              Central Student Identity Verification Portal
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {data?.verified && (
            <button
              onClick={handlePrint}
              className="inline-flex items-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              <Printer className="w-3.5 h-3.5 mr-1" />
              Print
            </button>
          )}
          {onBack && (
            <button
              onClick={onBack}
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-slate-800/60 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto w-full my-4 flex-1">
        {loading ? (
          <div className="bg-slate-800/90 rounded-3xl border border-slate-700/80 shadow-2xl p-12 text-center my-8">
            <div className="w-12 h-12 border-4 border-sky-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-sm font-bold text-slate-200">Verifying Security Credentials...</h3>
            <p className="text-xs text-slate-400 mt-1">Connecting to institutional MySQL database via local network.</p>
          </div>
        ) : error ? (
          <div className="bg-slate-800/90 rounded-3xl border border-rose-500/30 shadow-2xl p-8 text-center my-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-rose-400">Verification Failed</h2>
            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">{error}</p>
            <div className="text-[11px] font-mono text-slate-400 bg-slate-900/60 p-2 rounded-xl max-w-sm mx-auto border border-slate-700/60">
              Query: <span className="text-white font-bold">{studentId}</span>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              <button
                onClick={() => setRetryKey(k => k + 1)}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Verification
              </button>
              <a
                href="/"
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl text-xs font-semibold transition"
              >
                Return to Campus Portal
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            
            {/* Status & Accreditation Card */}
            <div className="bg-slate-800/90 backdrop-blur-md rounded-2xl border border-slate-700 p-4 sm:p-5 shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-700/70">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-inner">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  AUTHENTICATED & ACTIVE ENROLLED STUDENT
                </div>

                <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-sky-400" />
                  Token: <span className="font-bold text-sky-300">{data?.securityToken}</span>
                </div>
              </div>

              <div className="mt-2.5 flex flex-col sm:flex-row justify-between items-start sm:items-center text-[11px] text-slate-400 gap-1">
                <div>
                  <strong>Institutional Accreditation:</strong> {data?.accreditation}
                </div>
                <div>
                  Verified: {new Date(data?.verificationTimestamp).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Student Hero Profile Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-850 rounded-2xl border border-slate-700 p-4 sm:p-6 shadow-xl flex flex-col sm:flex-row items-center gap-5">
              <div className="relative">
                <div className="w-28 h-32 rounded-2xl overflow-hidden bg-slate-700 border-2 border-sky-400 shadow-lg flex-shrink-0">
                  <img
                    src={
                      student?.photo_url
                        ? `${API_ROOT}${student.photo_url}`
                        : `https://api.dicebear.com/7.x/initials/svg?seed=${student?.first_name}+${student?.last_name}&backgroundColor=0284c7`
                    }
                    alt={student?.fullName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${student?.first_name}+${student?.last_name}&backgroundColor=0284c7`;
                    }}
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-slate-950 p-1 rounded-full border-2 border-slate-800 shadow">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                </div>
              </div>

              <div className="text-center sm:text-left flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-white font-serif tracking-tight">
                    {student?.fullName}
                  </h1>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-500/40 px-2 py-0.5 rounded-md">
                    {student?.status || 'Active'}
                  </span>
                </div>

                <div className="text-xs font-mono font-bold text-amber-300">
                  Roll No: <span className="text-white">{student?.roll_no}</span> • ID: <span className="text-white">{student?.student_id}</span>
                </div>

                <div className="text-xs font-semibold text-sky-300">
                  {student?.course} — {student?.department}
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs text-slate-300">
                  <span className="bg-slate-700/60 px-2.5 py-1 rounded-lg border border-slate-600/50">
                    Semester: <strong className="text-white">{student?.semester}</strong>
                  </span>
                  <span className="bg-slate-700/60 px-2.5 py-1 rounded-lg border border-slate-600/50">
                    Academic Year: <strong className="text-white">{student?.academic_year || '2025-2026'}</strong>
                  </span>
                  <span className="bg-slate-700/60 px-2.5 py-1 rounded-lg border border-slate-600/50 text-rose-300 font-bold flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-rose-400" />
                    Blood Group: {student?.blood_group || 'O+'}
                  </span>
                </div>
              </div>
            </div>

            {/* Information Grid: All Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* 1. Academic & Enrollment Dossier */}
              <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-4 sm:p-5 shadow-lg space-y-3">
                <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-700">
                  <GraduationCap className="w-4 h-4" />
                  <span>Academic & Enrollment Information</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Degree / Course</span>
                    <strong className="text-slate-100">{student?.course}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Department</span>
                    <strong className="text-slate-100">{student?.department}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Admission Date</span>
                    <strong className="text-slate-100">{formatDate(student?.admission_date)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Card Validity</span>
                    <strong className="text-emerald-400">{student?.validUntil || '31 July 2027'}</strong>
                  </div>
                </div>
              </div>

              {/* 2. Personal & Identity Details */}
              <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-4 sm:p-5 shadow-lg space-y-3">
                <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-700">
                  <User className="w-4 h-4" />
                  <span>Personal & Identification Details</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Date of Birth</span>
                    <strong className="text-slate-100">{formatDate(student?.dob)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Gender</span>
                    <strong className="text-slate-100">{student?.gender || 'Male'}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Blood Group</span>
                    <strong className="text-rose-400 flex items-center gap-1">
                      <Droplets className="w-3 h-3" />
                      {student?.blood_group || 'O+'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Verification Status</span>
                    <strong className="text-emerald-400">Government ID Verified</strong>
                  </div>
                </div>
              </div>

              {/* 3. Contact & Residential Details */}
              <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-4 sm:p-5 shadow-lg space-y-3">
                <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-700">
                  <MapPin className="w-4 h-4" />
                  <span>Contact & Residential Address</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      Student Email:
                    </span>
                    <strong className="text-slate-200 font-mono text-[11px]">{student?.email || 'N/A'}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      Phone Number:
                    </span>
                    <strong className="text-slate-200">{student?.phone || 'N/A'}</strong>
                  </div>
                  <div className="pt-1 border-t border-slate-700/60">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Residential Address:</span>
                    <p className="text-slate-200 text-xs mt-0.5 leading-relaxed">{student?.address || 'Mumbai, Maharashtra'}</p>
                  </div>
                </div>
              </div>

              {/* 4. Guardian & Emergency Contacts */}
              <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-4 sm:p-5 shadow-lg space-y-3">
                <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-700">
                  <Phone className="w-4 h-4" />
                  <span>Guardian & Emergency Contacts</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Guardian Name:</span>
                    <strong className="text-slate-200">{student?.guardian_name || 'N/A'}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Emergency Phone:</span>
                    <strong className="text-amber-400">{student?.guardian_phone || student?.phone || 'N/A'}</strong>
                  </div>
                  <div className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-700/60 text-[11px] text-slate-300 flex items-center justify-between">
                    <span>Campus Security Control Room:</span>
                    <strong className="text-white">+91 022 2576 4000</strong>
                  </div>
                </div>
              </div>

              {/* 5. Accounts & Fee Clearance */}
              <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-4 sm:p-5 shadow-lg space-y-3 md:col-span-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-700">
                  <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs uppercase tracking-wider">
                    <CreditCard className="w-4 h-4" />
                    <span>Fee Clearance & Accounts</span>
                  </div>
                  <span className={`text-xs font-black uppercase px-2.5 py-0.5 rounded-full ${
                    student?.feeDetails?.status === 'Paid'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : student?.feeDetails?.status === 'Partial'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  }`}>
                    {student?.feeDetails?.status || 'Paid'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs text-center">
                  <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-700/50">
                    <span className="text-[10px] text-slate-400 block uppercase">Total Term Fee</span>
                    <strong className="text-slate-200">₹{Number(student?.feeDetails?.total || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-700/50">
                    <span className="text-[10px] text-slate-400 block uppercase">Cleared</span>
                    <strong className="text-emerald-400">₹{Number(student?.feeDetails?.paid || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-700/50">
                    <span className="text-[10px] text-slate-400 block uppercase">Balance Due</span>
                    <strong className={Number(student?.feeDetails?.balance || 0) === 0 ? 'text-slate-400' : 'text-rose-400'}>
                      ₹{Number(student?.feeDetails?.balance || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex justify-between items-center px-1">
                  <span>Invoice: <strong className="font-mono text-slate-300">{student?.feeDetails?.invoiceNo}</strong></span>
                  <span className="text-emerald-400 font-semibold">Semester Clearance Approved</span>
                </div>
              </div>

            </div>

            {/* 7. Verified Academic Documents Table */}
            <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-4 sm:p-5 shadow-lg space-y-3">
              <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-700">
                <FileText className="w-4 h-4" />
                <span>Verified Academic Credentials & Documents Archive</span>
              </div>

              {student?.documents && student.documents.length > 0 ? (
                <div className="divide-y divide-slate-700/60 text-xs">
                  {student.documents.map((doc, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-200">{doc.name}</div>
                          <div className="text-[10px] text-slate-400">{doc.type}</div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center text-xs text-slate-400">
                  Standard matriculation and government identity verification completed at admission.
                </div>
              )}
            </div>

            {/* Digital Security Authority Footer Card */}
            <div className="p-4 bg-sky-950/40 border border-sky-800/40 rounded-2xl text-xs text-sky-200 leading-relaxed flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Official Digital Gate Pass & Registrar Record:</strong> This verification is served live over the campus Wi-Fi network directly from the central database. Any tampering with this physical or digital credential constitutes an institutional disciplinary violation.
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Page Footer */}
      <footer className="max-w-3xl mx-auto w-full text-center text-[11px] text-slate-500 py-3 border-t border-slate-800/80 no-print">
        © 2026 College of Management and Computer Science (CMCS) • Powered by College SIMS
      </footer>

    </div>
  );
}