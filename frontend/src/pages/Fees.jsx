import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';
import {
  Receipt,
  Search,
  Filter,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Printer,
  Plus,
  Trash2,
  X,
  Building,
  User,
  ArrowRight,
  Clock,
  Sparkles
} from 'lucide-react';

export default function Fees() {
  const { user } = useAuth();
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({ totalBilled: 0, totalCollected: 0, totalPending: 0, totalInvoices: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [semFilter, setSemFilter] = useState('All');

  // Modals
  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Online/UPI');
  const [receiptModal, setReceiptModal] = useState(null);
  const [createModal, setCreateModal] = useState(false);
  const [studentsList, setStudentsList] = useState([]);
  const [createForm, setCreateForm] = useState({
    student_id: '',
    semester: 1,
    total_amount: '',
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [actionLoading, setActionLoading] = useState(false);

  const currentRole = user?.role || 'admin';
  const canCollect = currentRole === 'admin' || currentRole === 'clerk';

  const fetchFees = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (semFilter !== 'All') params.append('semester', semFilter);

      const res = await apiRequest(`/fees?${params.toString()}`);
      if (res.success) {
        setFees(res.fees);
        if (res.summary) {
          setSummary(res.summary);
        }
      }
    } catch (err) {
      console.error('Fetch fees error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await apiRequest('/students');
      if (res.success) {
        setStudentsList(res.students);
        if (res.students.length > 0 && !createForm.student_id) {
          setCreateForm(prev => ({ ...prev, student_id: res.students[0].student_id }));
        }
      }
    } catch (err) {
      console.error('Fetch students error:', err);
    }
  };

  useEffect(() => {
    fetchFees();
  }, [statusFilter, semFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFees();
  };

  const handleOpenPay = (fee) => {
    const due = Number(fee.total_amount) - Number(fee.paid_amount);
    setPayModal(fee);
    setPayAmount(due > 0 ? due : 0);
    setPayMethod('Online/UPI');
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const amountNum = Number(payAmount);
    if (!amountNum || amountNum <= 0) {
      alert('Please enter a valid payment amount greater than zero.');
      return;
    }

    const currentDue = Number(payModal.total_amount) - Number(payModal.paid_amount);
    if (amountNum > currentDue) {
      alert(`Amount cannot exceed the current outstanding due of ₹${currentDue.toLocaleString()}.`);
      return;
    }

    setActionLoading(true);
    try {
      const res = await apiRequest('/fees/pay', {
        method: 'POST',
        body: JSON.stringify({
          fee_id: payModal.id,
          payment_amount: amountNum,
          payment_method: payMethod
        })
      });

      if (res.success) {
        // Prepare receipt data
        const receiptData = {
          ...payModal,
          paid_amount: res.newPaid,
          status: res.newStatus,
          payment_method: payMethod,
          last_payment: amountNum,
          payment_date: new Date().toISOString().split('T')[0]
        };

        setPayModal(null);
        setPayAmount('');
        fetchFees();
        // Show receipt immediately for convenient printing
        setReceiptModal(receiptData);
      }
    } catch (err) {
      alert(err.message || 'Payment recording failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!createForm.student_id || !createForm.total_amount) {
      alert('Please select a student and enter total fee amount.');
      return;
    }

    setActionLoading(true);
    try {
      const res = await apiRequest('/fees/create', {
        method: 'POST',
        body: JSON.stringify(createForm)
      });
      if (res.success) {
        setCreateModal(false);
        setCreateForm({
          student_id: studentsList[0]?.student_id || '',
          semester: 1,
          total_amount: '',
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
        fetchFees();
      }
    } catch (err) {
      alert(err.message || 'Failed to create fee invoice');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteFee = async (fee) => {
    if (!window.confirm(`Delete invoice ${fee.invoice_no} for ${fee.first_name} ${fee.last_name}?`)) {
      return;
    }
    try {
      const res = await apiRequest(`/fees/${fee.id}`, { method: 'DELETE' });
      if (res.success) {
        fetchFees();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete fee record');
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-6 h-6 text-sky-600" />
            Fee Collection & Accounts Counter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Collect student fees, manage semester billing, track dues, and issue official payment receipts.
          </p>
        </div>

        {canCollect && (
          <button
            onClick={() => {
              fetchStudents();
              setCreateModal(true);
            }}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Create Fee Invoice
          </button>
        )}
      </div>

      {/* 2. Optimized Financial KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Collected */}
        <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Collected</div>
            <div className="text-xl font-extrabold text-emerald-700 font-mono">
              ₹{Number(summary.totalCollected || 0).toLocaleString()}
            </div>
            <div className="text-[10px] text-emerald-600 font-medium">Reconciled in account</div>
          </div>
        </div>

        {/* Total Outstanding Dues */}
        <div className="bg-white p-4 rounded-xl border border-rose-100 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Pending Dues</div>
            <div className="text-xl font-extrabold text-rose-600 font-mono">
              ₹{Number(summary.totalPending || 0).toLocaleString()}
            </div>
            <div className="text-[10px] text-rose-500 font-medium">Awaiting collection</div>
          </div>
        </div>

        {/* Total Billed Amount */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Billed</div>
            <div className="text-xl font-extrabold text-slate-900 font-mono">
              ₹{Number(summary.totalBilled || 0).toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Total fees assessed</div>
          </div>
        </div>

        {/* Total Invoices Count */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Invoices</div>
            <div className="text-xl font-extrabold text-slate-900 font-mono">
              {summary.totalInvoices || fees.length}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Student records</div>
          </div>
        </div>

      </div>

      {/* 3. Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, roll number, or invoice number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2 border-t border-slate-100">
          
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500 mr-1">Status:</span>
            {['All', 'Pending', 'Partial', 'Paid'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  statusFilter === st
                    ? st === 'Paid'
                      ? 'bg-emerald-600 text-white'
                      : st === 'Pending'
                      ? 'bg-rose-600 text-white'
                      : st === 'Partial'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Semester Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Semester:</span>
            <select
              value={semFilter}
              onChange={(e) => setSemFilter(e.target.value)}
              className="text-xs px-2.5 py-1 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              <option value="All">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* 4. Optimized Fees Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col justify-center items-center">
            <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs text-slate-500 font-medium">Loading fee records...</p>
          </div>
        ) : fees.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            No fee records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="p-3.5">Invoice #</th>
                  <th className="p-3.5">Student Details</th>
                  <th className="p-3.5">Semester</th>
                  <th className="p-3.5">Total Fee</th>
                  <th className="p-3.5">Paid Amount</th>
                  <th className="p-3.5">Balance Due</th>
                  <th className="p-3.5 text-center">Payment Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fees.map((f) => {
                  const balance = Number(f.total_amount) - Number(f.paid_amount);
                  const isPaid = f.status === 'Paid';
                  const isPartial = f.status === 'Partial';

                  return (
                    <tr key={f.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3.5 font-mono font-bold text-slate-800">
                        {f.invoice_no}
                      </td>

                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 text-sm">
                          {f.first_name} {f.last_name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {f.roll_no} • {f.department}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span className="font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
                          Sem {f.semester}
                        </span>
                      </td>

                      <td className="p-3.5 font-bold text-slate-900 font-mono">
                        ₹{Number(f.total_amount).toLocaleString()}
                      </td>

                      <td className="p-3.5 font-bold text-emerald-700 font-mono">
                        ₹{Number(f.paid_amount).toLocaleString()}
                      </td>

                      <td className="p-3.5 font-mono font-bold">
                        {balance > 0 ? (
                          <span className="text-rose-600 font-bold">₹{balance.toLocaleString()}</span>
                        ) : (
                          <span className="text-emerald-600 font-semibold">₹0 (Cleared)</span>
                        )}
                      </td>

                      <td className="p-3.5 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : isPartial
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>

                      <td className="p-3.5 text-right space-x-1.5">
                        
                        {/* Collect Fee Button (for pending or partial) */}
                        {canCollect && !isPaid && (
                          <button
                            type="button"
                            onClick={() => handleOpenPay(f)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition inline-flex items-center gap-1"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            Collect Fee
                          </button>
                        )}

                        {/* Print Receipt Button (if any payment was made) */}
                        {Number(f.paid_amount) > 0 && (
                          <button
                            type="button"
                            onClick={() => setReceiptModal(f)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg border border-slate-300 transition inline-flex items-center gap-1"
                            title="View / Print Official Receipt"
                          >
                            <Printer className="w-3.5 h-3.5 text-slate-600" />
                            Receipt
                          </button>
                        )}

                        {/* Delete invoice button (Admin or Clerk) */}
                        {canCollect && (
                          <button
                            type="button"
                            onClick={() => handleDeleteFee(f)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete invoice record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. Collect Fee Modal (Optimized with Quick-Fill & Balance Validation) */}
      {payModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">Collect Student Fee</h3>
              </div>
              <button
                onClick={() => setPayModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student summary box */}
            <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <span className="font-bold text-slate-800">{payModal.first_name} {payModal.last_name} ({payModal.roll_no})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice Number:</span>
                <span className="font-mono font-semibold text-slate-700">{payModal.invoice_no}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Fee:</span>
                <span className="font-mono font-bold text-slate-800">₹{Number(payModal.total_amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Already Paid:</span>
                <span className="font-mono font-bold text-emerald-700">₹{Number(payModal.paid_amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200 font-bold">
                <span className="text-rose-600">Current Outstanding Due:</span>
                <span className="font-mono text-rose-600 text-sm">
                  ₹{(Number(payModal.total_amount) - Number(payModal.paid_amount)).toLocaleString()}
                </span>
              </div>
            </div>

            <form onSubmit={handleRecordPayment} className="mt-4 space-y-3.5 text-xs">
              
              {/* Quick Fill Buttons */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Quick Amount Fill:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayAmount(Number(payModal.total_amount) - Number(payModal.paid_amount))}
                    className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-lg font-bold text-center transition"
                  >
                    Pay Full Due (₹{(Number(payModal.total_amount) - Number(payModal.paid_amount)).toLocaleString()})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayAmount(Math.round((Number(payModal.total_amount) - Number(payModal.paid_amount)) / 2))}
                    className="p-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 rounded-lg font-bold text-center transition"
                  >
                    Pay 50% Due (₹{Math.round((Number(payModal.total_amount) - Number(payModal.paid_amount)) / 2).toLocaleString()})
                  </button>
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Amount To Collect (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={Number(payModal.total_amount) - Number(payModal.paid_amount)}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Enter amount to receive..."
                  className="w-full text-sm font-mono font-bold px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                
                {/* Balance preview */}
                {Number(payAmount) > 0 && (
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>Remaining after this collection:</span>
                    <span className="font-mono font-bold text-slate-700">
                      ₹{Math.max(0, (Number(payModal.total_amount) - Number(payModal.paid_amount) - Number(payAmount))).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Payment Mode */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Payment Method *
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-800"
                >
                  <option>Online/UPI</option>
                  <option>Cash</option>
                  <option>Cheque</option>
                  <option>Bank Transfer</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setPayModal(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm transition disabled:opacity-50"
                >
                  {actionLoading ? 'Recording...' : 'Confirm & Collect Fee'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 6. Create Fee Invoice Modal */}
      {createModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-sky-600" />
                <h3 className="text-base font-bold text-slate-900">Create New Fee Invoice</h3>
              </div>
              <button
                onClick={() => setCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="mt-4 space-y-3.5 text-xs">
              
              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Student *</label>
                <select
                  value={createForm.student_id}
                  onChange={(e) => setCreateForm({ ...createForm, student_id: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none font-medium"
                >
                  {studentsList.map((s) => (
                    <option key={s.student_id} value={s.student_id}>
                      {s.first_name} {s.last_name} ({s.roll_no}) - {s.department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Semester *</label>
                  <select
                    value={createForm.semester}
                    onChange={(e) => setCreateForm({ ...createForm, semester: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Total Fee (₹) *</label>
                  <input
                    type="number"
                    required
                    min="100"
                    placeholder="e.g. 65000"
                    value={createForm.total_amount}
                    onChange={(e) => setCreateForm({ ...createForm, total_amount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Due Date</label>
                <input
                  type="date"
                  value={createForm.due_date}
                  onChange={(e) => setCreateForm({ ...createForm, due_date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none font-medium"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold shadow-sm"
                >
                  {actionLoading ? 'Creating...' : 'Create Invoice'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 7. Official Printable Fee Receipt Modal */}
      {receiptModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200">
            
            {/* Modal Controls (Hidden on Print) */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 no-print">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-sky-600" />
                <span className="font-bold text-slate-800 text-sm">Official College Fee Receipt</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintReceipt}
                  className="px-3 py-1.5 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Receipt
                </button>
                <button
                  onClick={() => setReceiptModal(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Receipt Body */}
            <div className="mt-4 p-5 border-2 border-slate-300 rounded-xl bg-white text-slate-800 text-xs font-sans space-y-4">
              
              {/* College Header */}
              <div className="text-center pb-3 border-b-2 border-slate-900">
                <div className="font-serif font-black text-base text-slate-900 tracking-tight uppercase">
                  Metropolitan Institute of Technology
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  Approved by AICTE • Affiliated to University of Mumbai • NAAC 'A++' Grade
                </div>
                <div className="inline-block mt-1 px-3 py-0.5 bg-slate-900 text-white rounded text-[10px] font-bold tracking-wider uppercase">
                  Fee Payment Receipt / Cash Voucher
                </div>
              </div>

              {/* Receipt Metadata */}
              <div className="grid grid-cols-2 gap-2 text-[11px] pb-2 border-b border-dashed border-slate-200">
                <div>
                  <span className="text-slate-400">Invoice No:</span>{' '}
                  <span className="font-mono font-bold text-slate-900">{receiptModal.invoice_no}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400">Receipt Date:</span>{' '}
                  <span className="font-medium text-slate-900">{receiptModal.payment_date || new Date().toISOString().split('T')[0]}</span>
                </div>
                <div>
                  <span className="text-slate-400">Academic Term:</span>{' '}
                  <span className="font-medium text-slate-900">2025–2026 (Sem {receiptModal.semester})</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400">Payment Mode:</span>{' '}
                  <span className="font-semibold text-slate-900">{receiptModal.payment_method || 'Online/UPI'}</span>
                </div>
              </div>

              {/* Student Info */}
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student Name:</span>
                  <span className="font-bold text-slate-900">{receiptModal.first_name} {receiptModal.last_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Roll No:</span>
                  <span className="font-mono font-bold text-slate-800">{receiptModal.roll_no}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department / Course:</span>
                  <span className="font-medium text-slate-800">{receiptModal.department} ({receiptModal.course || 'B.Tech'})</span>
                </div>
              </div>

              {/* Fee Breakdown Table */}
              <table className="w-full text-left border border-slate-200 rounded text-[11px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                    <th className="p-2">Description</th>
                    <th className="p-2 text-right">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  <tr>
                    <td className="p-2 text-slate-700">Total Semester Tuition & Academic Fee</td>
                    <td className="p-2 text-right font-bold text-slate-900">
                      ₹{Number(receiptModal.total_amount).toLocaleString()}
                    </td>
                  </tr>
                  {receiptModal.last_payment && (
                    <tr className="bg-emerald-50/50">
                      <td className="p-2 text-emerald-800 font-semibold">Current Transaction Paid</td>
                      <td className="p-2 text-right font-bold text-emerald-700">
                        ₹{Number(receiptModal.last_payment).toLocaleString()}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td className="p-2 text-slate-700">Cumulative Amount Paid To Date</td>
                    <td className="p-2 text-right font-bold text-emerald-800">
                      ₹{Number(receiptModal.paid_amount).toLocaleString()}
                    </td>
                  </tr>
                  <tr className="font-bold bg-slate-50">
                    <td className="p-2 text-slate-900">Remaining Balance Due</td>
                    <td className="p-2 text-right text-rose-600">
                      ₹{Math.max(0, Number(receiptModal.total_amount) - Number(receiptModal.paid_amount)).toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Status Stamp & Signatures */}
              <div className="pt-4 flex justify-between items-end">
                <div className="text-center">
                  <div className={`inline-block px-3 py-1 rounded-md text-xs font-black uppercase tracking-wider border-2 ${
                    receiptModal.status === 'Paid'
                      ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
                      : 'border-amber-600 text-amber-700 bg-amber-50'
                  }`}>
                    {receiptModal.status === 'Paid' ? 'PAID IN FULL' : 'PARTIAL PAYMENT'}
                  </div>
                  <div className="text-[9px] text-slate-400 mt-1">Computer Generated Receipt</div>
                </div>

                <div className="text-center">
                  <div className="w-28 border-b border-slate-800 pb-4"></div>
                  <div className="text-[10px] font-bold text-slate-700 mt-1">Authorized Cashier</div>
                  <div className="text-[9px] text-slate-400">Accounts Counter</div>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
