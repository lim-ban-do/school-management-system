'use client';
import React from 'react';
import { 
  Users, UserCheck, BookOpen, DollarSign, Calendar, 
  FileSpreadsheet, Award, TrendingUp, PieChart as PieIcon, BarChart2, Activity
} from 'lucide-react';

interface AdminDashboardModuleProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  dbData: any;
}

export default function AdminDashboardModule({ currentView, setCurrentView, dbData }: AdminDashboardModuleProps) {
  const studentCount = dbData?.students?.length || 520;
  const staffCount = dbData?.staff?.length || 48;
  const classCount = dbData?.classes?.length || 12;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
        <div>
          <h1 className="text-xl font-black text-slate-900">System Analytics & Dashboard</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Comprehensive analytics featuring bar charts, pie charts, and histograms.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Term 1, 2026 Active
          </span>
        </div>
      </div>

      {/* Small & Nice Compact Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div 
          onClick={() => setCurrentView('student-management')}
          className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 hover:border-sky-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-sky-50 text-sky-600 p-2.5 rounded-xl group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">+12% term</span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{studentCount}</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">Total Students</div>
          </div>
        </div>

        <div 
          onClick={() => setCurrentView('staff-management')}
          className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 hover:border-emerald-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <UserCheck className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">100% Active</span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{staffCount}</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">Teaching Staff</div>
          </div>
        </div>

        <div 
          onClick={() => setCurrentView('classes')}
          className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 hover:border-amber-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-amber-50 text-amber-600 p-2.5 rounded-xl group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">Grades 8-12</span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{classCount}</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">Active Classes</div>
          </div>
        </div>

        <div 
          onClick={() => setCurrentView('fees')}
          className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 hover:border-purple-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-purple-50 text-purple-600 p-2.5 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">75% Collected</span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">K85,250</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">Fees Collected (ZMW)</div>
          </div>
        </div>
      </div>

      {/* 3 Main Charts Section: Bar Chart, Pie Chart, and Histogram */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Bar Chart: Term Performance & Attendance */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-sky-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Bar Chart: Term Comparison</h3>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold">
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-sky-600 rounded-xs"></span> Attendance</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-500 rounded-xs"></span> Performance</span>
              </div>
            </div>
            <div className="h-52 flex items-end justify-around gap-4 pt-6 pb-2 border-b border-slate-100">
              {[
                { term: 'Term 1', att: 94, perf: 82 },
                { term: 'Term 2', att: 91, perf: 85 },
                { term: 'Term 3', att: 96, perf: 88 },
              ].map((col) => (
                <div key={col.term} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-2 h-36">
                    <div className="w-7 bg-sky-600 rounded-t-lg transition-all relative group flex items-center justify-center text-[9px] text-white font-bold pb-1" style={{ height: `${col.att}%` }}>
                      {col.att}%
                    </div>
                    <div className="w-7 bg-emerald-500 rounded-t-lg transition-all relative group flex items-center justify-center text-[9px] text-white font-bold pb-1" style={{ height: `${col.perf}%` }}>
                      {col.perf}%
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-700">{col.term}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 font-medium text-center">
            Comparative multi-bar analysis across academic terms
          </div>
        </div>

        {/* 2. Pie / Donut Chart: Student Enrollment by Stream */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <PieIcon className="w-4 h-4 text-purple-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Pie Chart: Stream Breakdown</h3>
            </div>
            <div className="flex items-center justify-center py-4">
              {/* SVG Donut Pie Chart */}
              <div className="relative w-36 h-36">
                <svg viewBox="0 0 36 36" className="w-36 h-36 transform -rotate-90">
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#e2e8f0" strokeWidth="3.8"></circle>
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#0284c7" strokeWidth="3.8" strokeDasharray="45 55" strokeDashoffset="0"></circle>
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#10b981" strokeWidth="3.8" strokeDasharray="30 70" strokeDashoffset="-45"></circle>
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f59e0b" strokeWidth="3.8" strokeDasharray="25 75" strokeDashoffset="-75"></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-black text-slate-900">520</span>
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Students</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pt-2">
              <div className="bg-sky-50 p-2 rounded-xl">
                <div className="text-xs font-black text-sky-700">45%</div>
                <div className="text-[10px] text-slate-500 font-bold">Science</div>
              </div>
              <div className="bg-emerald-50 p-2 rounded-xl">
                <div className="text-xs font-black text-emerald-700">30%</div>
                <div className="text-[10px] text-slate-500 font-bold">Arts</div>
              </div>
              <div className="bg-amber-50 p-2 rounded-xl">
                <div className="text-xs font-black text-amber-700">25%</div>
                <div className="text-[10px] text-slate-500 font-bold">Commerce</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Histogram: Exam Score Distribution */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Histogram: Score Frequency</h3>
            </div>
            <div className="h-52 flex items-end justify-between gap-2 pt-6 pb-2 border-b border-slate-100">
              {[
                { range: '0-40', count: 15, height: '20%' },
                { range: '41-55', count: 45, height: '45%' },
                { range: '56-70', count: 120, height: '85%' },
                { range: '71-85', count: 95, height: '70%' },
                { range: '86-100', count: 60, height: '50%' },
              ].map((hist) => (
                <div key={hist.range} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">
                  <div className="w-full bg-emerald-500 rounded-t-sm transition-all relative group flex items-center justify-center text-[9px] text-white font-bold pb-1" style={{ height: hist.height }}>
                    {hist.count}
                  </div>
                  <span className="text-[10px] font-bold text-slate-600">{hist.range}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 font-medium text-center">
            Frequency distribution of student assessment scores
          </div>
        </div>
      </div>

      {/* Recent Activities & Attendance Status Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Recent System Activities</h3>
            <button onClick={() => setCurrentView('announcements')} className="text-xs font-bold text-sky-600 hover:underline">View All</button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-medium">
              <div className="flex items-center gap-3">
                <div className="bg-sky-100 text-sky-700 p-2 rounded-lg font-bold"><Users className="w-4 h-4" /></div>
                <div>
                  <div className="font-bold text-slate-900">New student registered</div>
                  <div className="text-[11px] text-slate-500">John Banda enrolled in Grade 10 Science</div>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold">2 hours ago</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-medium">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 text-purple-700 p-2 rounded-lg font-bold"><DollarSign className="w-4 h-4" /></div>
                <div>
                  <div className="font-bold text-slate-900">Fees payment received</div>
                  <div className="text-[11px] text-slate-500">K1,200 via Airtel Money (INV-2026-001)</div>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold">3 hours ago</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-medium">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 text-emerald-700 p-2 rounded-lg font-bold"><FileSpreadsheet className="w-4 h-4" /></div>
                <div>
                  <div className="font-bold text-slate-900">Exam results published</div>
                  <div className="text-[11px] text-slate-500">Mathematics Term 1 assessment scores uploaded</div>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold">1 day ago</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">Today&apos;s Attendance Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2.5 bg-emerald-50 rounded-xl text-xs font-bold text-emerald-800">
              <span>Present</span>
              <span>490 Students (94%)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-amber-50 rounded-xl text-xs font-bold text-amber-800">
              <span>Late</span>
              <span>18 Students (3%)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-rose-50 rounded-xl text-xs font-bold text-rose-800">
              <span>Absent</span>
              <span>12 Students (3%)</span>
            </div>
          </div>
          <button 
            onClick={() => setCurrentView('attendance')}
            className="w-full mt-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
          >
            Manage Daily Register
          </button>
        </div>
      </div>
    </div>
  );
}
