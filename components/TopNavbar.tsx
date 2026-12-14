'use client';
import React from 'react';
import { Search, Bell, LogOut } from 'lucide-react';

interface TopNavbarProps {
  currentUserRole: string;
  setCurrentUserRole: (role: string) => void;
  setCurrentView: (view: string) => void;
}

export default function TopNavbar({ currentUserRole, setCurrentUserRole, setCurrentView }: TopNavbarProps) {
  const rolesList = [
    { value: 'admin', label: 'System Administrator (All Access)' },
    { value: 'headteacher', label: 'Headteacher / Principal' },
    { value: 'deputy_headteacher', label: 'Deputy Headteacher' },
    { value: 'registrar', label: 'Registrar / Admissions' },
    { value: 'bursar', label: 'Bursar / Accountant' },
    { value: 'teacher', label: 'Teacher' },
    { value: 'class_teacher', label: 'Class Teacher' },
    { value: 'librarian', label: 'Librarian' },
    { value: 'student', label: 'Student Portal' },
    { value: 'parent', label: 'Parent / Guardian' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
      {/* Search Input */}
      <div className="relative w-96">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search students, teachers, records..."
          className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>

      {/* Right User Area */}
      <div className="flex items-center gap-4">
        {/* Role / Account Access */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
          <span className="text-slate-400">Account:</span>
          {currentUserRole === 'admin' ? (
            <select
              value={currentUserRole}
              onChange={(e) => setCurrentUserRole(e.target.value)}
              className="bg-transparent font-bold text-sky-700 focus:outline-none cursor-pointer capitalize"
            >
              {rolesList.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          ) : (
            <span className="font-bold text-sky-700 capitalize">{currentUserRole.replace('_', ' ')} Account</span>
          )}
        </div>

        {/* Notifications */}
        <div className="relative cursor-pointer bg-slate-50 border border-slate-200 p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow">
            2
          </span>
        </div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
          <div className="w-9 h-9 bg-sky-800 text-white font-black rounded-full flex items-center justify-center text-sm shadow">
            {currentUserRole[0].toUpperCase()}
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-bold text-slate-900 capitalize">{currentUserRole.replace('_', ' ')}</div>
            <div className="text-[10px] text-slate-500 font-medium">DigitalMinds Zambia</div>
          </div>
          <button
            onClick={() => setCurrentView('login')}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg ml-2"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
