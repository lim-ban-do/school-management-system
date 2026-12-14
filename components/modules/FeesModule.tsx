'use client';
import React, { useState } from 'react';
import { CreditCard, Printer, Download, Eye, Plus, X } from 'lucide-react';
import { downloadCsv, downloadHtmlDocument, triggerPrint } from '@/lib/exportUtils';
import { showSuccess, showToast } from '@/lib/alerts';

interface FeesModuleProps {
  dbData?: any;
  onUpdateDb?: (newData: any) => void;
  readOnlyStudent?: boolean;
  studentName?: string;
}

export default function FeesModule({
  dbData,
  onUpdateDb,
  readOnlyStudent = false,
  studentName = 'John Banda',
}: FeesModuleProps) {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [receiptRow, setReceiptRow] = useState<any | null>(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number>(2);
  const [paymentAmount, setPaymentAmount] = useState<number>(600);
  const [paymentMethod, setPaymentMethod] = useState<'mobile_money' | 'bank_transfer' | 'cash'>('mobile_money');
  const [newInvoiceEnrollmentId, setNewInvoiceEnrollmentId] = useState<number>(1);
  const [newInvoiceAmount, setNewInvoiceAmount] = useState<number>(1200);

  const students = dbData?.students || [];
  const enrollments = dbData?.enrollments || [];
  const invoices = dbData?.invoices || [];
  const invoiceItems = dbData?.invoice_items || [];
  const payments = dbData?.payments || [];

  const feeRecords = invoices.map((inv: any) => {
    const enr = enrollments.find((e: any) => e.id === inv.enrollment_id);
    const stu = students.find((s: any) => s.id === enr?.student_id);
    const name = inv.student_name || (stu ? `${stu.first_name} ${stu.last_name}` : 'Student');
    const itemsTotal = invoiceItems
      .filter((it: any) => it.invoice_id === inv.id)
      .reduce((acc: number, it: any) => acc + Number(it.amount || 0), 0);
    const amount = inv.total_amount ?? (itemsTotal > 0 ? itemsTotal : 1200);
    const paid = payments
      .filter((p: any) => p.invoice_id === inv.id)
      .reduce((acc: number, p: any) => acc + Number(p.amount || 0), 0);
    const balance = Math.max(0, amount - paid);

    return {
      id: inv.id,
      name,
      amount,
      paid,
      balance,
      invoice: inv.invoice_number,
      desc: 'Term 1 Tuition & PTA Levy',
      invoiceDate: inv.invoice_date,
      dueDate: inv.due_date,
    };
  });

  const visibleRecords = readOnlyStudent
    ? feeRecords.filter((f: any) => f.name.toLowerCase() === studentName.toLowerCase())
    : feeRecords;

  const displayRecords = visibleRecords.length > 0 ? visibleRecords : feeRecords.slice(0, 1);

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbData || !onUpdateDb) return;
    const invId = Number(selectedInvoiceId);
    const payAmt = Math.max(1, Number(paymentAmount));
    const targetRecord = feeRecords.find((r: any) => r.id === invId);

    const newPayment = {
      id: Date.now(),
      invoice_id: invId,
      amount: payAmt,
      payment_method: paymentMethod,
      transaction_reference: `TXN-${Date.now().toString().slice(-6)}`,
      payment_date: new Date().toISOString().split('T')[0],
      notes: `Recorded via Bursary`,
    };

    const newPaidTotal = (targetRecord?.paid || 0) + payAmt;
    const targetTotal = targetRecord?.amount || 1200;
    const newStatus = newPaidTotal >= targetTotal ? 'paid' : 'partially_paid';

    const updatedInvoices = invoices.map((inv: any) =>
      inv.id === invId ? { ...inv, status: newStatus } : inv
    );

    onUpdateDb({
      ...dbData,
      payments: [...payments, newPayment],
      invoices: updatedInvoices,
    });
    setIsPaymentModalOpen(false);
    showSuccess(
      'Payment Recorded',
      `K${payAmt.toLocaleString()} received for ${targetRecord?.name || 'student'} (${newPayment.transaction_reference}).`
    );
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbData || !onUpdateDb) return;
    const invId = Date.now();
    const enr = enrollments.find((eItem: any) => eItem.id === Number(newInvoiceEnrollmentId));
    const stu = students.find((s: any) => s.id === enr?.student_id);
    const createdInvoice = {
      id: invId,
      enrollment_id: Number(newInvoiceEnrollmentId),
      term_id: 1,
      invoice_number: `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`,
      invoice_date: new Date().toISOString().split('T')[0],
      due_date: '2026-04-30',
      status: 'unpaid',
      total_amount: Number(newInvoiceAmount),
      student_name: stu ? `${stu.first_name} ${stu.last_name}` : 'Student',
    };
    onUpdateDb({
      ...dbData,
      invoices: [...invoices, createdInvoice],
    });
    setIsInvoiceModalOpen(false);
    showSuccess('Invoice Issued', `Invoice ${createdInvoice.invoice_number} for K${Number(newInvoiceAmount).toLocaleString()} created.`);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'fee-ledger.csv',
      ['#', 'Student', 'Invoice', 'Invoiced (ZMW)', 'Paid (ZMW)', 'Balance (ZMW)', 'Status'],
      displayRecords.map((f: any, idx: number) => [
        idx + 1,
        f.name,
        f.invoice,
        f.amount,
        f.paid,
        f.balance,
        f.balance === 0 ? 'Paid in Full' : 'Balance Due',
      ])
    );
    showToast('Fee ledger CSV downloaded');
  };

  const handleDownloadReceipt = (rec: any) => {
    const schoolName = dbData?.branding?.schoolName || 'School Management System';
    downloadHtmlDocument(
      `receipt-${rec.invoice.toLowerCase()}.html`,
      `Fee Statement — ${rec.invoice}`,
      `<h1>${schoolName}</h1>
       <p class="sub">Official Bursary Fee Statement &amp; Receipt</p>
       <div class="meta">
         <div><strong>Student:</strong> ${rec.name}</div>
         <div><strong>Invoice No:</strong> ${rec.invoice}</div>
         <div><strong>Description:</strong> ${rec.desc}</div>
         <div><strong>Status:</strong> ${rec.balance === 0 ? 'Paid in Full' : 'Balance Due'}</div>
       </div>
       <table>
         <thead><tr><th>Total Invoiced</th><th>Amount Paid</th><th>Outstanding Balance</th></tr></thead>
         <tbody>
           <tr><td>K${rec.amount.toLocaleString()}</td><td>K${rec.paid.toLocaleString()}</td><td>K${rec.balance.toLocaleString()}</td></tr>
         </tbody>
       </table>`
    );
    showToast(`Receipt ${rec.invoice} downloaded`);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {readOnlyStudent ? 'My Finances & Fee Statement' : 'Fees Management'}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            {readOnlyStudent
              ? `Personal fee invoices and payment receipts for ${displayRecords[0]?.name || studentName}`
              : 'Invoice tracking, bursary payments, and term balances (ZMW)'}
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export Fee Statement CSV"
            aria-label="Export Fee Statement CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Fee Statement"
            aria-label="Print Fee Statement"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
          {!readOnlyStudent && (
            <>
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(true)}
                title="Create New Invoice"
                aria-label="Create New Invoice"
                className="p-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const firstDue = feeRecords.find((r: any) => r.balance > 0) || feeRecords[0];
                  if (firstDue) {
                    setSelectedInvoiceId(firstDue.id);
                    setPaymentAmount(firstDue.balance || 600);
                  }
                  setIsPaymentModalOpen(true);
                }}
                title="Record Fee Payment"
                aria-label="Record Fee Payment"
                className="p-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
        <div className="p-4 border-b border-slate-200">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Fee Ledger &amp; Payment Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">{readOnlyStudent ? 'Invoice' : 'Student'}</th>
                <th className="py-3.5 px-4">Invoice No.</th>
                <th className="py-3.5 px-4">Amount (ZMW)</th>
                <th className="py-3.5 px-4">Paid (ZMW)</th>
                <th className="py-3.5 px-4">Balance (ZMW)</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
              {displayRecords.map((f: any, idx: number) => (
                <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {readOnlyStudent ? f.desc : f.name}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#0284c7] font-semibold">{f.invoice}</td>
                  <td className="py-3.5 px-4 font-semibold">K{f.amount.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-600">K{f.paid.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-bold text-rose-600">K{f.balance.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-bold">
                    {f.balance === 0 ? (
                      <span className="text-emerald-700">Paid in Full</span>
                    ) : (
                      <span className="text-amber-700">Balance Due</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right no-print">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setReceiptRow(f)}
                        title="View Fee Receipt"
                        aria-label="View Fee Receipt"
                        className="p-2 bg-sky-50 text-[#0284c7] hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadReceipt(f)}
                        title="Download Receipt"
                        aria-label="Download Receipt"
                        className="p-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      {!readOnlyStudent && f.balance > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedInvoiceId(f.id);
                            setPaymentAmount(f.balance);
                            setIsPaymentModalOpen(true);
                          }}
                          title="Record Payment for Student"
                          aria-label="Record Payment for Student"
                          className="p-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Summary Banner */}
        <div className="bg-slate-50 p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-center tabular-nums">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl font-black text-[#0284c7]">
              K{displayRecords.reduce((acc: number, r: any) => acc + r.amount, 0).toLocaleString()}
            </div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Total Fees Invoiced</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl font-black text-emerald-600">
              K{displayRecords.reduce((acc: number, r: any) => acc + r.paid, 0).toLocaleString()}
            </div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Total Paid</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl font-black text-rose-600">
              K{displayRecords.reduce((acc: number, r: any) => acc + r.balance, 0).toLocaleString()}
            </div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Outstanding Balance</div>
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      {!readOnlyStudent && isPaymentModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-amber-700 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Record Fee Payment</h3>
              <button type="button" onClick={() => setIsPaymentModalOpen(false)} title="Close" aria-label="Close" className="text-amber-200 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student Invoice</label>
                <select
                  value={selectedInvoiceId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setSelectedInvoiceId(id);
                    const rec = feeRecords.find((r: any) => r.id === id);
                    if (rec) setPaymentAmount(rec.balance || rec.amount);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {feeRecords.map((r: any) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {r.invoice} (Balance: K{r.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Amount Paid (ZMW)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  <option value="mobile_money">Mobile Money (Airtel / MTN)</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      {!readOnlyStudent && isInvoiceModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Create Student Invoice</h3>
              <button type="button" onClick={() => setIsInvoiceModalOpen(false)} title="Close" aria-label="Close" className="text-sky-100 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateInvoice} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student</label>
                <select
                  value={newInvoiceEnrollmentId}
                  onChange={(e) => setNewInvoiceEnrollmentId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {enrollments.map((enr: any) => {
                    const stu = students.find((s: any) => s.id === enr.student_id);
                    return (
                      <option key={enr.id} value={enr.id}>
                        {stu ? `${stu.first_name} ${stu.last_name} (${stu.admission_number})` : `Enrollment #${enr.id}`}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Invoice Amount (ZMW)</label>
                <input
                  type="number"
                  min={50}
                  required
                  value={newInvoiceAmount}
                  onChange={(e) => setNewInvoiceAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsInvoiceModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-[#0284c7] text-white rounded-xl text-xs font-bold cursor-pointer">
                  Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptRow && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-5 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Fee Statement &amp; Receipt</h3>
                <p className="text-xs text-sky-100 font-mono">{receiptRow.invoice}</p>
              </div>
              <div className="flex items-center gap-1.5 no-print">
                <button type="button" onClick={() => triggerPrint()} title="Print Receipt" aria-label="Print Receipt" className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer">
                  <Printer className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => handleDownloadReceipt(receiptRow)} title="Download Receipt" aria-label="Download Receipt" className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer">
                  <Download className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setReceiptRow(null)} title="Close" aria-label="Close" className="p-1.5 text-sky-100 hover:text-white cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-3 text-xs tabular-nums">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Student</span>
                <span className="font-bold text-slate-900">{receiptRow.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Description</span>
                <span className="font-semibold text-slate-800">{receiptRow.desc}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Total Invoiced</span>
                <span className="font-bold text-slate-900">K{receiptRow.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Total Paid</span>
                <span className="font-bold text-emerald-700">K{receiptRow.paid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Balance Due</span>
                <span className="font-black text-rose-600">K{receiptRow.balance.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
