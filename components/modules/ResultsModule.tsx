'use client';
import React, { useState } from 'react';
import { BookOpen, Download, User, DollarSign, FileText } from 'lucide-react';

export default function ResultsModule() {
  const [activeTab, setActiveTab] = useState<'results' | 'biodata' | 'finances' | 'registration'>('results');

  const results = [
    { subject: 'Mathematics', t1: 78, t2: 82, t3: 85 },
    { subject: 'English Language', t1: 80, t2: 84, t3: 87 },
    { subject: 'Physics', t1: 76, t2: 80, t3: 83 },
    { subject: 'Chemistry', t1: 75, t2: 78, t3: 81 },
    { subject: 'Biology', t1: 82, t2: 85, t3: 89 },
    { subject: 'Geography', t1: 79, t2: 81, t3: 84 },
    { subject: 'Civic Education', t1: 88, t2: 90, t3: 92 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Student Portal</h1>
          <p className="text-xs text-slate-500 font-medium">Logged in as: John Banda (Admission No: ADM/2026/001)</p>
        </div>
        <button
          onClick={() => alert('Official Zambian Ministry Report Card downloaded!')}
          className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow transition-all cursor-pointer"
        >
          <Download className="w-4 h-4" /> Download Report Card
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('results')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'results' ? 'bg-sky-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
        >
          My Results
        </button>
        <button
          onClick={() => setActiveTab('biodata')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'biodata' ? 'bg-sky-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
        >
          Bio Data
        </button>
        <button
          onClick={() => setActiveTab('finances')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'finances' ? 'bg-sky-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
        >
          My Finances
        </button>
        <button
          onClick={() => setActiveTab('registration')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'registration' ? 'bg-sky-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
        >
          My Registration
        </button>
      </div>

      {activeTab === 'results' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Subject Performance Breakdown (Term 1 - Term 3)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Subject</th>
                  <th className="py-3.5 px-4">Term 1</th>
                  <th className="py-3.5 px-4">Term 2</th>
                  <th className="py-3.5 px-4">Term 3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {results.map((r) => (
                  <tr key={r.subject} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{r.subject}</td>
                    <td className="py-3.5 px-4 font-semibold text-sky-600">{r.t1} / 100</td>
                    <td className="py-3.5 px-4 font-semibold text-sky-600">{r.t2} / 100</td>
                    <td className="py-3.5 px-4 font-black text-emerald-600">{r.t3} / 100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'biodata' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Student Biodata Profile</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
            <div className="space-y-3">
              <div><span className="text-slate-400 block">Full Name:</span> <span className="font-bold text-slate-900 text-sm">John Mulenga Banda</span></div>
              <div><span className="text-slate-400 block">Admission Number:</span> <span className="font-bold text-sky-700 text-sm">ADM/2026/001</span></div>
              <div><span className="text-slate-400 block">Sex:</span> <span className="font-bold text-slate-800">Male</span></div>
              <div><span className="text-slate-400 block">Date of Birth:</span> <span className="font-bold text-slate-800">12th April 2010</span></div>
            </div>
            <div className="space-y-3">
              <div><span className="text-slate-400 block">Home Address:</span> <span className="font-bold text-slate-800">Plot 45, Independence Ave, Lusaka</span></div>
              <div><span className="text-slate-400 block">Parent / Guardian:</span> <span className="font-bold text-slate-800">Banda Senior (+260 977000007)</span></div>
              <div><span className="text-slate-400 block">Relationship:</span> <span className="font-bold text-slate-800">Father</span></div>
              <div><span className="text-slate-400 block">School Email:</span> <span className="font-bold text-slate-800">john.banda@student.digitalminds.edu.zm</span></div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'finances' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Fee Ledger & Payment Receipts</span>
            <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full text-xs">Balance: K0 (Fully Paid)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Invoice No.</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Paid</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                <tr>
                  <td className="py-3.5 px-4 font-bold text-sky-700">INV-2026-001</td>
                  <td className="py-3.5 px-4">Term 1 Tuition & PTA Levy</td>
                  <td className="py-3.5 px-4 font-semibold">K1,200</td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-600">K1,200</td>
                  <td className="py-3.5 px-4"><span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold text-[10px]">Paid</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'registration' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Enrollment & Registration Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
            <div className="space-y-3">
              <div><span className="text-slate-400 block">Academic Year:</span> <span className="font-bold text-slate-900 text-sm">2026 Academic Year</span></div>
              <div><span className="text-slate-400 block">Enrolled Class:</span> <span className="font-bold text-sky-700 text-sm">Grade 10 - Science Stream</span></div>
              <div><span className="text-slate-400 block">Enrollment Date:</span> <span className="font-bold text-slate-800">12th January 2026</span></div>
            </div>
            <div className="space-y-3">
              <div><span className="text-slate-400 block">Class Teacher:</span> <span className="font-bold text-slate-800">Mr. Chisala</span></div>
              <div><span className="text-slate-400 block">Enrollment Status:</span> <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full text-xs">Enrolled & Active</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
