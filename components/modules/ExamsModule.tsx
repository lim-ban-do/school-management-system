'use client';
import React, { useState } from 'react';
import { FileSpreadsheet, Printer, Award } from 'lucide-react';

export default function ExamsModule() {
  const [term, setTerm] = useState('Term 1');
  const [className, setClassName] = useState('Grade 10');

  const examResults = [
    { id: 1, name: 'John Banda', math: 78, eng: 82, total: 160, grade: 'A' },
    { id: 2, name: 'Mary Phiri', math: 85, eng: 80, total: 165, grade: 'A' },
    { id: 3, name: 'Peter Zulu', math: 70, eng: 75, total: 145, grade: 'B' },
    { id: 4, name: 'Grace Chisenga', math: 88, eng: 84, total: 172, grade: 'A' },
    { id: 5, name: 'Kelvin Mwansa', math: 76, eng: 79, total: 155, grade: 'B' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Examinations & Results</h1>
          <p className="text-xs text-slate-500 font-medium">Record assessment scores and generate student report cards</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <select value={term} onChange={(e) => setTerm(e.target.value)} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
            <option>Term 1</option>
            <option>Term 2</option>
            <option>Term 3</option>
          </select>
          <select value={className} onChange={(e) => setClassName(e.target.value)} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
            <option>Grade 10</option>
            <option>Grade 11</option>
            <option>Grade 12</option>
          </select>
          <button onClick={() => alert('Exam scores loaded successfully.')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow transition-all">
            Generate
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Exam Results • {term} • {className}</span>
          <button
            onClick={() => alert('Report cards PDF generated for printing!')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report Card
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Mathematics</th>
                <th className="py-3.5 px-4">English</th>
                <th className="py-3.5 px-4">Total Score</th>
                <th className="py-3.5 px-4">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {examResults.map((ex, idx) => (
                <tr key={ex.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{ex.name}</td>
                  <td className="py-3.5 px-4 font-semibold text-blue-600">{ex.math} / 100</td>
                  <td className="py-3.5 px-4 font-semibold text-blue-600">{ex.eng} / 100</td>
                  <td className="py-3.5 px-4 font-black text-slate-900">{ex.total} / 200</td>
                  <td className="py-3.5 px-4">
                    <span className="bg-emerald-100 text-emerald-800 font-black px-2.5 py-1 rounded-md text-xs">
                      {ex.grade}
                    </span>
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
