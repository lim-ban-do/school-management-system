'use client';
import React from 'react';
import { FileText, CheckCircle2 } from 'lucide-react';

export default function RegistrationView() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">My Registration & Enrolment</h1>
        <p className="text-xs text-slate-500 font-medium">Academic year registration and class assignment records</p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Student is officially registered and enrolled for the 2026 Academic Year at DigitalMinds Secondary School, Zambia.</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">Academic Year:</span> <span className="font-bold text-slate-900 text-sm">2026 Academic Year</span></div>
            <div><span className="text-slate-400 block mb-0.5">Enrolled Class & Stream:</span> <span className="font-bold text-sky-700 text-sm">Grade 10 - Science Stream</span></div>
            <div><span className="text-slate-400 block mb-0.5">Admission Number:</span> <span className="font-bold text-slate-800">ADM/2026/001</span></div>
          </div>
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">Enrollment Date:</span> <span className="font-bold text-slate-800">12th January 2026</span></div>
            <div><span className="text-slate-400 block mb-0.5">Class Teacher:</span> <span className="font-bold text-slate-800">Mr. Chisala</span></div>
            <div><span className="text-slate-400 block mb-0.5">Status:</span> <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full text-[10px]">Active Enrolled</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
