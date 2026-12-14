'use client';
import React, { useState } from 'react';
import { DollarSign, CreditCard, Plus, CheckCircle } from 'lucide-react';

export default function FeesModule() {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const feeRecords = [
    { id: 1, name: 'John Banda', amount: 1200, paid: 1200, balance: 0 },
    { id: 2, name: 'Mary Phiri', amount: 1200, paid: 600, balance: 600 },
    { id: 3, name: 'Peter Zulu', amount: 1200, paid: 1200, balance: 0 },
    { id: 4, name: 'Grace Chisenga', amount: 1200, paid: 600, balance: 600 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Fees Management</h1>
          <p className="text-xs text-slate-500 font-medium">Invoice tracking, bursary payments, and term balances (ZMW)</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => alert('Fee structures configured.')} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-all">
            Set Fees
          </button>
          <button onClick={() => setIsPaymentModalOpen(true)} className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow transition-all flex items-center gap-2">
            <CreditCard className="w-4 h-4" /> Record Payment
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Fee Ledger & Payment Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Amount (ZMW)</th>
                <th className="py-3.5 px-4">Paid (ZMW)</th>
                <th className="py-3.5 px-4">Balance (ZMW)</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {feeRecords.map((f, idx) => (
                <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{f.name}</td>
                  <td className="py-3.5 px-4 font-semibold">K{f.amount.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-600">K{f.paid.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-bold text-rose-600">K{f.balance.toLocaleString()}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button onClick={() => alert(`Viewing fee statement for ${f.name}`)} className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1 rounded-lg text-xs font-semibold">
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Summary Banner */}
        <div className="bg-slate-50 p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-2xl font-black text-blue-600">K4,800</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Total Fees Invoiced</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-2xl font-black text-emerald-600">K3,600</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Total Paid</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-2xl font-black text-rose-600">K1,200</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Total Outstanding Balance</div>
          </div>
        </div>
      </div>

      {isPaymentModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="bg-amber-700 p-6 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">Record Fee Payment</h3>
              <button onClick={() => setIsPaymentModalOpen(false)} className="text-amber-200 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student Name</label>
                <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
                  <option>Mary Phiri (Balance: K600)</option>
                  <option>Grace Chisenga (Balance: K600)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Amount Paid (ZMW)</label>
                <input type="number" defaultValue={600} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium">
                  <option>Mobile Money (Airtel / MTN)</option>
                  <option>Bank Transfer</option>
                  <option>Cash</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button onClick={() => setIsPaymentModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold">Cancel</button>
                <button onClick={() => { alert('Payment recorded successfully!'); setIsPaymentModalOpen(false); }} className="px-5 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold shadow-md">Confirm Payment</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
