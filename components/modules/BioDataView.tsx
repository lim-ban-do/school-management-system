'use client';
import React from 'react';
import { User } from 'lucide-react';

export default function BioDataView() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">Student Bio Data</h1>
        <p className="text-xs text-slate-500 font-medium">Official student profile and guardian records</p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-sky-100 flex items-center justify-center font-black text-sky-700 text-2xl shadow-inner">
            JB
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">John Mulenga Banda</h3>
            <p className="text-xs text-sky-700 font-bold">Admission No: ADM/2026/001 • Grade 10 Science</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">First Name:</span> <span className="font-bold text-slate-900 text-sm">John</span></div>
            <div><span className="text-slate-400 block mb-0.5">Middle Name:</span> <span className="font-bold text-slate-900 text-sm">Mulenga</span></div>
            <div><span className="text-slate-400 block mb-0.5">Last Name:</span> <span className="font-bold text-slate-900 text-sm">Banda</span></div>
            <div><span className="text-slate-400 block mb-0.5">Sex:</span> <span className="font-bold text-slate-800">Male</span></div>
            <div><span className="text-slate-400 block mb-0.5">Date of Birth:</span> <span className="font-bold text-slate-800">12th April 2010</span></div>
          </div>
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">Home Address:</span> <span className="font-bold text-slate-800">Plot 45, Independence Ave, Lusaka</span></div>
            <div><span className="text-slate-400 block mb-0.5">Parent / Guardian:</span> <span className="font-bold text-slate-800">Banda Senior</span></div>
            <div><span className="text-slate-400 block mb-0.5">Guardian Phone:</span> <span className="font-bold text-sky-700">+260 977000007</span></div>
            <div><span className="text-slate-400 block mb-0.5">Relationship:</span> <span className="font-bold text-slate-800">Father</span></div>
            <div><span className="text-slate-400 block mb-0.5">School Email:</span> <span className="font-bold text-slate-800">john.banda@student.digitalminds.edu.zm</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
