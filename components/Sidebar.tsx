'use client';
import React from 'react';
import { 
  LayoutDashboard, Users, UserCheck, BookOpen, Calendar, 
  FileSpreadsheet, DollarSign, Clock, BarChart3, Bell, 
  Settings, LogOut, GraduationCap, Shield, User, FileText
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  currentUserRole: string;
}

export default function Sidebar({ currentView, setCurrentView, currentUserRole }: SidebarProps) {
  const allNavItems = [
    { key: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar', 'teacher', 'class_teacher', 'librarian'] },
    
    // Admin Only User Management
    { key: 'user-management', label: 'Users', icon: Users, roles: ['admin'] },

    { key: 'student-management', label: 'Students', icon: Users, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'class_teacher'] },
    { key: 'staff-management', label: 'Staff', icon: UserCheck, roles: ['admin', 'headteacher', 'deputy_headteacher'] },
    { key: 'classes', label: 'Classes & Subjects', icon: BookOpen, roles: ['admin', 'headteacher', 'teacher', 'class_teacher'] },
    { key: 'attendance', label: 'Attendance', icon: Calendar, roles: ['admin', 'headteacher', 'deputy_headteacher', 'teacher', 'class_teacher'] },
    { key: 'exams', label: 'Examinations', icon: FileSpreadsheet, roles: ['admin', 'headteacher', 'deputy_headteacher', 'teacher', 'class_teacher'] },
    { key: 'fees', label: 'Fees & Finance', icon: DollarSign, roles: ['admin', 'headteacher', 'bursar', 'student', 'parent'] },
    { key: 'timetable', label: 'Timetable', icon: Clock, roles: ['admin', 'headteacher', 'deputy_headteacher', 'teacher'] },
    { key: 'reports', label: 'Reports', icon: BarChart3, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar'] },
    
    // Student & Parent Dedicated Sidebar Items
    { key: 'results-view', label: 'My Results', icon: BookOpen, roles: ['student', 'parent'] },
    { key: 'bio-data', label: 'Bio Data', icon: User, roles: ['student', 'parent'] },
    { key: 'registration', label: 'My Registration', icon: FileText, roles: ['student', 'parent'] },

    { key: 'announcements', label: 'Announcements', icon: Bell, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar', 'teacher', 'class_teacher', 'librarian', 'student', 'parent'] },
    { key: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'headteacher'] },
    { key: 'login', label: 'Log Out', icon: LogOut, roles: ['admin', 'headteacher', 'deputy_headteacher', 'registrar', 'bursar', 'teacher', 'class_teacher', 'librarian', 'student', 'parent'] },
  ];

  const filteredNavItems = allNavItems.filter(item => {
    if (item.key === 'user-management') return currentUserRole === 'admin';
    return item.roles.includes(currentUserRole) || currentUserRole === 'admin';
  });

  return (
    <aside className="w-64 bg-[#0284c7] text-white flex flex-col fixed top-0 left-0 h-screen z-50 shadow-xl overflow-y-auto">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3 border-b border-sky-500/30 shrink-0">
        <div className="bg-white text-sky-700 p-2 rounded-xl shadow">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div>
          <span className="font-black text-sm tracking-wider block">DIGITALMINDS</span>
          <span className="text-[10px] text-sky-200 capitalize font-bold flex items-center gap-1 mt-0.5">
            <Shield className="w-3 h-3 text-sky-300" /> {currentUserRole.replace('_', ' ')}
          </span>
        </div>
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
                if ((currentUserRole === 'student' || currentUserRole === 'parent') && item.key === 'admin-dashboard') {
                  setCurrentView('results-view');
                } else {
                  setCurrentView(item.key);
                }
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-white text-sky-800 shadow-md font-black'
                  : 'text-sky-100 hover:bg-sky-700/60 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-sky-700' : 'text-sky-200'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
