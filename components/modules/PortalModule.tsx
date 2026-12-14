'use client';
import React from 'react';
import { User, CalendarCheck, Award, DollarSign, Bell, ArrowRight } from 'lucide-react';

interface PortalModuleProps {
  setCurrentView: (view: string) => void;
}

export default function PortalModule({ setCurrentView }: PortalModuleProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Parent / Student Portal</h1>
          <p className="text-xs text-slate-500 font-medium">Logged in as: John Banda (Grade 10 - Science)</p>
        </div>
        <button
          onClick={() => setCurrentView('results-view')}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow transition-all"
        >
          View Full Exam Results <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Student Profile Card & Summary stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-black text-2xl mb-3 shadow-inner">
            JB
          </div>
          <h3 className="text-base font-black text-slate-900">John Banda</h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Grade 10 - Science</p>
          <span className="mt-3 bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full text-[10px]">
            Active Student
          </span>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Attendance</span>
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-black text-slate-900">95%</div>
            <div className="text-[11px] text-emerald-600 font-bold mt-0.5">Excellent Attendance</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Average Grade</span>
            <div className="bg-amber-50 text-amber-600 p-2 rounded-xl">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-black text-slate-900">A</div>
            <div className="text-[11px] text-amber-600 font-bold mt-0.5">Top 5% in Class</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Fee Balance</span>
            <div className="bg-purple-50 text-purple-600 p-2 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-black text-emerald-600">K0</div>
            <div className="text-[11px] text-emerald-600 font-bold mt-0.5">Fully Paid</div>
          </div>
        </div>
      </div>

      {/* Latest Announcement */}
      <div className="bg-blue-900 text-white p-6 rounded-2xl shadow-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
            <Bell className="w-6 h-6 text-blue-200" />
          </div>
          <div>
            <div className="text-xs font-bold text-blue-200 uppercase tracking-wider">Latest Announcement</div>
            <h4 className="text-base font-bold mt-0.5">School Reopens on 5th January 2027</h4>
            <p className="text-xs text-blue-100/80 mt-1">All students are expected to report back in full uniform by 08:00 hours.</p>
          </div>
        </div>
        <button onClick={() => setCurrentView('announcements')} className="bg-white text-blue-900 font-bold px-4 py-2 rounded-xl text-xs hover:bg-blue-50 transition-colors whitespace-nowrap">
          Read All
        </button>
      </div>
    </div>
  );
}
