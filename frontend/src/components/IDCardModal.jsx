import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Printer,
  X,
  ShieldCheck,
  Phone,
  MapPin,
  ExternalLink,
  Sparkles,
  Droplets,
  Wifi,
  Copy,
  Check,
  Smartphone,
  Lock,
  Zap,
  Shield
} from 'lucide-react';
import { API_ROOT, API_BASE_URL } from '../api';

export default function IDCardModal({ student, onClose }) {
  if (!student) return null;

  // Dynamically detect local Wi-Fi / LAN IP address
  const [wifiIp, setWifiIp] = useState(() => {
    const host = window.location.hostname;
    return host && host !== 'localhost' && host !== '127.0.0.1' ? host : '';
  });
  const [allIps, setAllIps] = useState([]);
  const [copied, setCopied] = useState(false);
  const [customIp, setCustomIp] = useState('');
  const [isEditingIp, setIsEditingIp] = useState(false);
  const [detecting, setDetecting] = useState(true);
  const [useSsl, setUseSsl] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchLocalIp() {
      try {
        setDetecting(true);
        // Use current hostname if available, or localhost for API lookup
        const host = window.location.hostname || 'localhost';
        const res = await fetch(`http://${host}:5000/api/verify/network/ip`);
        const json = await res.json();
        if (isMounted && json.success) {
          if (json.allIps && json.allIps.length > 0) {
            setAllIps(json.allIps);
          }
          // If we don't have an active IP from URL or if URL is localhost, use detected localIp
          if (!wifiIp || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            if (json.localIp && json.localIp !== '127.0.0.1') {
              setWifiIp(json.localIp);
            }
          }
        }
      } catch (e) {
        console.warn('Could not detect network IP:', e);
      } finally {
        if (isMounted) setDetecting(false);
      }
    }
    fetchLocalIp();
    return () => { isMounted = false; };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const activeHost = wifiIp || window.location.hostname || '127.0.0.1';
  // Use port 5000 for direct instant pre-bundled load, or 5443 for SSL encrypted HTTPS
  const protocol = useSsl ? 'https:' : 'http:';
  const qrPort = useSsl ? ':5443' : ':5000';
  const verificationUrl = `${protocol}//${activeHost}${qrPort}/verify/${student.student_id}`;

  const copyLink = () => {
    navigator.clipboard?.writeText(verificationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const studentPhotoUrl = student.photo_url
    ? `${API_ROOT}${student.photo_url}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${student.first_name}+${student.last_name}&backgroundColor=0f2b5c`;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-50 rounded-2xl shadow-2xl max-w-4xl w-full p-4 sm:p-6 border border-slate-300 max-h-[95vh] overflow-y-auto">
        
        {/* Modal Toolbar */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-200 no-print">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-sky-800" />
              <h2 className="text-lg font-bold text-slate-900 font-serif">
                Institutional Student Identity Card & QR Verification
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Dual-sided CR80 Smart Card with embedded local Wi-Fi verification QR code.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center px-4 py-2 bg-[#0e2340] hover:bg-[#1a3860] text-white text-xs font-bold rounded-lg shadow transition"
            >
              <Printer className="w-4 h-4 mr-1.5" />
              Print Smart Card
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Local Wi-Fi QR Notice Banner */}
        <div className="mt-3 p-3 bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-200 rounded-xl no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm mt-0.5">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sky-950 flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5 text-sky-600" />
                Local Wi-Fi QR Scan Active
                <span className="ml-1 text-[10px] font-mono bg-sky-200/70 text-sky-900 px-1.5 py-0.2 rounded font-semibold">
                  IP: {wifiIp || (detecting ? 'Detecting...' : '127.0.0.1')}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Connect any mobile phone or device to this computer's <strong>Wi-Fi network</strong> and scan the QR code. All academic, personal, fee clearance, and document records will display directly on the phone.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto flex-shrink-0">
            {/* SSL / Fast Mode Switcher */}
            <button
              type="button"
              onClick={() => setUseSsl(!useSsl)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border shadow-sm ${
                useSsl
                  ? 'bg-emerald-700 text-white border-emerald-800'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
              title="Toggle between Fast Single-Port Mode and Institutional SSL License HTTPS"
            >
              {useSsl ? <Lock className="w-3.5 h-3.5 text-amber-300" /> : <Zap className="w-3.5 h-3.5 text-amber-500" />}
              <span>{useSsl ? 'SSL HTTPS (5443)' : '⚡ Fast QR (5000)'}</span>
            </button>

            {allIps.length > 1 && (
              <select
                value={wifiIp}
                onChange={(e) => setWifiIp(e.target.value)}
                className="px-2 py-1 text-xs border border-sky-300 rounded-lg bg-white font-mono text-slate-700 focus:outline-none"
              >
                {allIps.map((adapter) => (
                  <option key={adapter.ip} value={adapter.ip}>
                    {adapter.name} ({adapter.ip})
                  </option>
                ))}
              </select>
            )}

            {isEditingIp ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  placeholder="e.g. 192.168.1.9"
                  value={customIp}
                  onChange={(e) => setCustomIp(e.target.value)}
                  className="px-2 py-1 text-xs border border-sky-300 rounded font-mono w-32"
                />
                <button
                  onClick={() => {
                    if (customIp.trim()) setWifiIp(customIp.trim());
                    setIsEditingIp(false);
                  }}
                  className="px-2 py-1 bg-sky-600 text-white rounded text-[11px] font-semibold"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setCustomIp(wifiIp);
                  setIsEditingIp(true);
                }}
                className="text-[11px] text-sky-700 hover:underline font-medium"
              >
                Custom IP
              </button>
            )}

            <button
              onClick={copyLink}
              className="px-2.5 py-1 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm transition"
              title="Copy verification URL"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              {copied ? 'Copied!' : 'Copy URL'}
            </button>

            <a
              href={verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Page
            </a>
          </div>
        </div>

        {/* Printable Card Area */}
        <div id="printable-id-card" className="py-5 flex flex-col lg:flex-row gap-6 justify-center items-center">
          
          {/* ================= FRONT OF THE PVC CARD ================= */}
          <div className="w-[325px] h-[500px] bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-300 flex flex-col justify-between relative select-none">
            
            {/* Lanyard punch hole representation */}
            <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-1.5 bg-slate-200 rounded-full border border-slate-300 z-20"></div>

            {/* Top Navy Header with Gold Foil effect */}
            <div className="bg-[#0e2340] text-white pt-5 pb-3 px-3 text-center border-b-2 border-amber-500 relative">
              <div className="flex items-center justify-center space-x-2 mb-1">
                <div className="w-6 h-6 rounded bg-amber-500 flex items-center justify-center text-slate-950 font-black text-xs font-serif">
                  C
                </div>
                <div className="text-[10px] font-black tracking-tight uppercase font-serif text-slate-100">
                  COLLEGE OF MANAGEMENT & COMPUTER SCIENCE
                </div>
              </div>
              <div className="text-[7.5px] uppercase tracking-wider text-amber-300 font-semibold">
                Approved by AICTE & UGC • NAAC 'A+' Accredited
              </div>
            </div>

            {/* Card Body */}
            <div className="px-4 py-2 flex flex-col items-center flex-1 justify-between">
              
              {/* Photo Frame with Security Border */}
              <div className="relative mt-1">
                <div className="w-24 h-28 rounded-lg border-2 border-slate-800 shadow-md overflow-hidden bg-slate-100">
                  <img
                    src={studentPhotoUrl}
                    alt={student.first_name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${student.first_name}+${student.last_name}&backgroundColor=0f2b5c`;
                    }}
                  />
                </div>
                {/* Hologram Badge effect */}
                <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-400 to-amber-200 text-slate-950 text-[8px] font-extrabold px-1.5 py-0.5 rounded shadow border border-amber-500 flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-amber-800" />
                  AUTHENTIC
                </div>
              </div>

              {/* Student Name and Program */}
              <div className="text-center mt-2">
                <h3 className="font-extrabold text-slate-900 text-base font-serif uppercase tracking-tight">
                  {student.first_name} {student.last_name}
                </h3>
                <div className="text-[11px] font-bold text-sky-900 mt-0.5">
                  {student.course}
                </div>
                <div className="text-[10px] text-slate-600 font-medium">
                  {student.department}
                </div>
              </div>

              {/* Data Table */}
              <div className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-[11px] space-y-1">
                <div className="flex justify-between border-b border-slate-200 pb-1">
                  <span className="text-slate-500 font-medium">Roll Number:</span>
                  <span className="font-mono font-bold text-slate-900">{student.roll_no}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-1">
                  <span className="text-slate-500 font-medium">Enrollment No:</span>
                  <span className="font-mono font-bold text-slate-800">{student.student_id}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-1">
                  <span className="text-slate-500 font-medium">Academic Year:</span>
                  <span className="font-semibold text-slate-800">{student.academic_year || '2025–2026'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Blood Group:</span>
                  <span className="font-bold text-rose-700 flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-rose-600" />
                    {student.blood_group || 'O+'}
                  </span>
                </div>
              </div>

              {/* Card Bottom QR & Validity Section */}
              <div className="w-full pt-1 flex items-center justify-between">
                <div className="bg-white p-1 rounded border border-slate-300 shadow-sm">
                  <QRCodeSVG
                    value={verificationUrl}
                    size={60}
                    level="M"
                    includeMargin={false}
                  />
                </div>
                <div className="text-right leading-tight">
                  <div className="text-[9px] font-bold text-slate-800 uppercase tracking-wider">
                    Digital Verification
                  </div>
                  <div className="text-[8px] text-sky-700 font-semibold">Wi-Fi Instant Scan</div>
                  <div className="text-[9px] font-bold text-emerald-800 mt-1">
                    Valid Thru: 30-06-2027
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Color Stripe */}
            <div className="bg-[#0e2340] h-2 w-full"></div>
          </div>

          {/* ================= BACK OF THE PVC CARD ================= */}
          <div className="w-[325px] h-[500px] bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-300 flex flex-col justify-between relative select-none">
            
            {/* Lanyard punch hole representation */}
            <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-1.5 bg-slate-200 rounded-full border border-slate-300 z-20"></div>

            {/* Magnetic Stripe */}
            <div className="mt-5 w-full h-10 bg-slate-900"></div>

            {/* Regulations and Guidelines */}
            <div className="px-4 py-2 text-[10px] text-slate-600 flex-1 flex flex-col justify-between">
              
              <div>
                <div className="text-center font-bold uppercase text-[11px] text-slate-800 tracking-wider pb-1 border-b border-slate-200">
                  Instructions & Emergency Information
                </div>

                <ul className="list-disc pl-4 space-y-1 text-slate-600 text-[9.5px] mt-2 leading-relaxed">
                  <li>This card is the property of College of Management and Computer Science.</li>
                  <li>Mandatory to wear inside academic blocks, laboratories & libraries.</li>
                  <li>Loss of card must be reported immediately to the Senior Clerk Desk.</li>
                  <li>QR code connects across Campus Wi-Fi to verify complete student credentials.</li>
                </ul>
              </div>

              {/* Emergency Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-1 text-[10px]">
                <div className="font-bold text-slate-800 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-sky-800" />
                  Campus Emergency Helpline:
                </div>
                <div className="text-slate-600 flex justify-between">
                  <span>Guardian Contact:</span>
                  <strong className="text-slate-900">{student.guardian_phone || student.phone || '+91 9820011223'}</strong>
                </div>
                <div className="text-slate-600 flex justify-between">
                  <span>Control Room:</span>
                  <strong className="text-slate-900">+91 022 2576 4000</strong>
                </div>
              </div>

              {/* Barcode representation */}
              <div className="text-center">
                <div className="h-7 w-48 mx-auto bg-[repeating-linear-gradient(90deg,#000,#000_2px,#fff_2px,#fff_4px,#000_4px,#000_7px,#fff_7px,#fff_9px)] border border-slate-400"></div>
                <div className="text-[9px] font-mono tracking-widest text-slate-700 mt-0.5">
                  *{student.roll_no}*
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-2 border-t border-slate-200 flex justify-between items-end text-[9px] text-slate-600">
                <div className="text-center">
                  <div className="font-serif italic text-xs text-slate-800">Ananya Sen</div>
                  <div className="border-t border-slate-400 pt-0.5 font-bold">Dean of Academics</div>
                </div>
                <div className="text-center">
                  <div className="font-serif italic text-xs text-slate-800">R. Sharma</div>
                  <div className="border-t border-slate-400 pt-0.5 font-bold">Principal & Director</div>
                </div>
              </div>

            </div>

            {/* Bottom Footer Stripe */}
            <div className="bg-slate-100 px-3 py-1.5 border-t border-slate-200 text-center text-[8px] text-slate-500">
              MIT Central Campus, Technology Park, Powai, Mumbai - 400076
            </div>

          </div>

        </div>

        {/* Verification Link Preview */}
        <div className="mt-2 p-3 bg-white rounded-xl border border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-2 no-print text-xs">
          <div className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-sky-800" />
            <span className="font-semibold text-slate-700">Embedded QR Verification URL:</span>
            <span className="font-mono text-sky-700 text-[11px] truncate max-w-sm font-semibold">{verificationUrl}</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Open camera on mobile connected to Wi-Fi to scan.
          </div>
        </div>

      </div>
    </div>
  );
}
