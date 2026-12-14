'use client';
import React, { useState } from 'react';
import { Lock, User, GraduationCap, ArrowRight } from 'lucide-react';

interface LoginModuleProps {
  onLoginSuccess: (role: string) => void;
  setCurrentView: (view: string) => void;
}

export default function LoginModule({ onLoginSuccess, setCurrentView }: LoginModuleProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('••••••••');
  const [selectedRole, setSelectedRole] = useState('admin');

  const roles = [
    { key: 'admin', label: 'Administrator' },
    { key: 'headteacher', label: 'Headteacher' },
    { key: 'deputy_headteacher', label: 'Deputy Head' },
    { key: 'registrar', label: 'Registrar' },
    { key: 'bursar', label: 'Bursar' },
    { key: 'teacher', label: 'Teacher' },
    { key: 'class_teacher', label: 'Class Teacher' },
    { key: 'librarian', label: 'Librarian' },
    { key: 'student', label: 'Student' },
    { key: 'parent', label: 'Parent' },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess(selectedRole);
    if (selectedRole === 'student' || selectedRole === 'parent') {
      setCurrentView('portal');
    } else {
      setCurrentView('admin-dashboard');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="bg-gradient-to-r from-sky-700 to-blue-900 p-8 text-center text-white relative">
          <div className="bg-white/10 w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-inner">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">DigitalMinds Secondary School</h2>
          <p className="text-xs text-sky-200 mt-1">Role-Based School Management System (Zambia)</p>
        </div>

        <form onSubmit={handleLogin} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Select User Role</label>
            <div className="grid grid-cols-3 gap-2">
              {roles.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => {
                    setSelectedRole(r.key);
                    setUsername(r.key);
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl capitalize transition-all border ${
                    selectedRole === r.key
                      ? 'bg-sky-600 text-white border-sky-600 shadow-md'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Username / Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-600"
                placeholder="Enter username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-600"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
          >
            Login to Portal <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center pt-2">
            <span className="text-[11px] text-slate-400">Admin can switch accounts; other roles are restricted to their own portal.</span>
          </div>
        </form>
      </div>
    </div>
  );
}
