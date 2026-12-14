'use client';
import React, { useState } from 'react';
import { CalendarCheck, Filter, CheckCircle2 } from 'lucide-react';

export default function AttendanceModule() {
  const [grade, setGrade] = useState('Grade 10');
  const [term, setTerm] = useState('Term 1');

  const attendanceRecords = [
    { id: 1, name: 'John Banda', status: 'Present', date: '01/12/2026', color: 'bg-emerald-50 text-emerald-700' },
    { id: 2, name: 'Mary Phiri', status: 'Present', date: '01/12/2026', color: 'bg-emerald-50 text-emerald-700' },
    { id: 3, name: 'Peter Zulu', status: 'Absent', date: '01/12/2026', color: 'bg-rose-50 text-rose-700' },
    { id: 4, name: 'Grace Chisenga', status: 'Present', date: '01/12/2026', color: 'bg-emerald-50 text-emerald-700' },
    { id: 5, name: 'Kelvin Mwansa', status: 'Late', date: '01/12/2026', color: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Attendance Management</h1>
          <p className="text-xs text-slate-500 font-medium">Daily roll call and attendance registers for Zambian secondary classes</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <select value={grade} onChange={(e) => setGrade(e.target.value)} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
            <option>Grade 10</option>
            <option>Grade 11</option>
            <option>Grade 12</option>
          </select>
          <select value={term} onChange={(e) => setTerm(e.target.value)} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
            <option>Term 1</option>
            <option>Term 2</option>
            <option>Term 3</option>
          </select>
          <button onClick={() => alert('Attendance report generated successfully.')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow transition-all">
            View Report
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Register for {grade} ({term})</span>
          <span className="text-xs text-slate-400 font-medium">Date: 01 December 2026</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {attendanceRecords.map((att, idx) => (
                <tr key={att.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{att.name}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${att.color}`}>
                      {att.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">{att.date}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button onClick={() => alert(`Marked attendance updated for ${att.name}`)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-lg text-xs font-semibold">
                      Change Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
