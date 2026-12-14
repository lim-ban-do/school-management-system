'use client';
import React from 'react';
import { Users, CalendarCheck, FileSpreadsheet, DollarSign, BookOpen, Award, Download } from 'lucide-react';

export default function ReportsModule() {
  const reports = [
    { title: 'Student List', icon: Users, desc: 'Complete roster of active students by grade and stream.', color: 'bg-blue-600' },
    { title: 'Attendance Report', icon: CalendarCheck, desc: 'Term attendance registers and absenteeism summaries.', color: 'bg-indigo-600' },
    { title: 'Results Report', icon: FileSpreadsheet, desc: 'Examination scores and cumulative grade analytics.', color: 'bg-sky-600' },
    { title: 'Fee Summary', icon: DollarSign, desc: 'Bursary statements, revenue totals, and outstanding dues.', color: 'bg-amber-600' },
    { title: 'Class List', icon: BookOpen, desc: 'Stream lists, teacher allocations, and room capacities.', color: 'bg-teal-600' },
    { title: 'Performance', icon: Award, desc: 'Academic performance rankings and subject pass rates.', color: 'bg-purple-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">Reports Center</h1>
        <p className="text-xs text-slate-500 font-medium">Generate, preview, and export official Zambian Ministry of Education reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((rep) => {
          const Icon = rep.icon;
          return (
            <div key={rep.title} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className={`${rep.color} text-white p-3 rounded-xl w-fit mb-4 shadow-sm`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{rep.title}</h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">{rep.desc}</p>
              </div>
              <button
                onClick={() => alert(`Generating ${rep.title} PDF report...`)}
                className="mt-6 w-full bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors border border-slate-200"
              >
                <Download className="w-4 h-4 text-blue-600" /> Export PDF Report
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
