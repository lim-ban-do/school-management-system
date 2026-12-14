'use client';
import React from 'react';
import { GraduationCap, Shield, User, Globe, LayoutGrid, ArrowLeft } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  currentUserRole: string;
  setCurrentUserRole: (role: string) => void;
}

export default function Navbar({ currentView, setCurrentView, currentUserRole, setCurrentUserRole }: NavbarProps) {
  return (
    <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('showcase')}>
          <div className="bg-blue-600 p-2.5 rounded-xl shadow-md flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-wider bg-gradient-to-r from-white via-blue-100 to-blue-300 bg-clip-text text-transparent">
                DIGITALMINDS
              </span>
              <span className="text-xs bg-blue-500/30 text-blue-200 border border-blue-400/30 px-2 py-0.5 rounded-full">
                Zambia Ed
              </span>
            </div>
            <p className="text-xs text-blue-200/80 font-medium">Technology • Innovation • Better Education</p>
          </div>
        </div>

        {/* Quick Navigation / Showcase View Toggle */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {currentView !== 'showcase' && (
            <button
              onClick={() => setCurrentView('showcase')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-800 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-all shadow"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Showcase Grid
            </button>
          )}

          <div className="flex bg-blue-900/80 border border-blue-700/50 rounded-lg p-1 text-xs">
            <span className="px-2.5 py-1 text-blue-300 font-medium flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> Role:
            </span>
            {(['admin', 'teacher', 'bursar', 'student', 'parent'] as const).map((role) => (
              <button
                key={role}
                onClick={() => {
                  setCurrentUserRole(role);
                  if (currentView === 'showcase') setCurrentView('admin-dashboard');
                }}
                className={`px-2.5 py-1 rounded-md capitalize font-semibold transition-all ${
                  currentUserRole === role
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-blue-200 hover:text-white hover:bg-blue-800/50'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          {/* Zambia Flag Badge */}
          <div className="hidden lg:flex items-center gap-2 bg-blue-900/60 border border-blue-600/40 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-100">
            <span>🇿🇲</span>
            <span>One Secondary School in Zambia</span>
          </div>
        </div>
      </div>
    </header>
  );
}
