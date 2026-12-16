'use client';
import React from 'react';
import {
  LayoutDashboard, Users, UserCheck, BookOpen, Calendar,
  FileSpreadsheet, DollarSign, Clock, BarChart3, Bell,
  Settings, LogOut, Shield, User, FileText, X
} from 'lucide-react';
import SchoolLogo from '@/components/SchoolLogo';
import type { SchoolBranding } from '@/lib/db';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  currentUserRole: string;
  branding?: SchoolBranding;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  currentView,
  setCurrentView,
  currentUserRole,
  branding,
  isOpen = false,
  onClose,
}: SidebarProps) {
  const isStudentOrParent = currentUserRole === 'student' || currentUserRole === 'parent';

  const allNavItems = [
    { key: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar', 'teacher', 'class_teacher', 'librarian'] },
    { key: 'user-management', label: 'Users', icon: Users, roles: ['admin'] },
    { key: 'student-management', label: 'Students', icon: Users, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'class_teacher'] },
    { key: 'staff-management', label: 'Staff', icon: UserCheck, roles: ['admin', 'headteacher', 'deputy_headteacher'] },
    { key: 'classes', label: 'Classes & Subjects', icon: BookOpen, roles: ['admin', 'headteacher', 'teacher', 'class_teacher'] },
    { key: 'attendance', label: 'Attendance', icon: Calendar, roles: ['admin', 'headteacher', 'deputy_headteacher', 'teacher', 'class_teacher'] },
    { key: 'exams', label: 'Examinations', icon: FileSpreadsheet, roles: ['admin', 'headteacher', 'deputy_headteacher', 'teacher', 'class_teacher'] },
    { key: 'fees', label: isStudentOrParent ? 'My Finances' : 'Fees & Finance', icon: DollarSign, roles: ['admin', 'headteacher', 'bursar', 'student', 'parent'] },
    { key: 'timetable', label: 'Timetable', icon: Clock, roles: ['admin', 'headteacher', 'deputy_headteacher', 'teacher'] },
    { key: 'reports', label: 'Reports', icon: BarChart3, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar'] },
    { key: 'results-view', label: 'My Results', icon: BookOpen, roles: ['student', 'parent'] },
    { key: 'bio-data', label: 'Bio Data', icon: User, roles: ['student', 'parent'] },
    { key: 'registration', label: 'My Registration', icon: FileText, roles: ['student', 'parent'] },
    { key: 'announcements', label: 'Announcements', icon: Bell, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar', 'teacher', 'class_teacher', 'librarian', 'student', 'parent'] },
    { key: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'headteacher'] },
    { key: 'login', label: 'Log Out', icon: LogOut, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar', 'teacher', 'class_teacher', 'librarian', 'student', 'parent'] },
  ];

  const filteredNavItems = allNavItems.filter((item) => {
    if (currentUserRole === 'admin') {
      return true;
    }
    if (item.key === 'user-management') return false;
    if (isStudentOrParent && ['results-view', 'bio-data', 'fees', 'registration', 'announcements', 'login'].includes(item.key)) {
      return true;
    }
    if (isStudentOrParent) return false;
    return item.roles.includes(currentUserRole);
  });

  const schoolName = branding?.schoolName?.trim() || 'School Management System';

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="no-print fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden"
        />
      )}
      <aside
        className={`no-print w-64 bg-[#0284c7] text-white flex flex-col fixed top-0 left-0 h-screen z-50 shadow-xl overflow-y-auto transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between gap-2 border-b border-sky-500/30 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <SchoolLogo logoUrl={branding?.logoDataUrl} schoolName={schoolName} size="md" />
            <div className="min-w-0">
              <span className="font-black text-xs tracking-wide block truncate">{schoolName}</span>
              <span className="text-[10px] text-sky-200 capitalize font-bold flex items-center gap-1 mt-0.5">
                <Shield className="w-3 h-3 text-sky-300 shrink-0" /> {currentUserRole.replace('_', ' ')}
              </span>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close Navigation"
              aria-label="Close Navigation"
              className="lg:hidden p-1.5 rounded-lg text-sky-100 hover:bg-sky-700/60 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation List */}
        <nav className="flex-1 p-3 space-y-1">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.key || (item.key === 'admin-dashboard' && currentView === 'showcase');
            return (
              <button
                key={item.key}
                onClick={() => {
                  setCurrentView(item.key);
                  onClose?.();
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-sky-800 shadow-md font-black'
                    : 'text-sky-100 hover:bg-sky-700/60 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-700' : 'text-sky-200'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
