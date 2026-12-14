'use client';
import React, { useState } from 'react';
import { Search, Bell, LogOut, X, CheckCheck, ArrowRight, Menu } from 'lucide-react';
import { showToast } from '@/lib/alerts';

interface TopNavbarProps {
  loggedInRole: string;
  currentUserRole: string;
  setCurrentUserRole: (role: string) => void;
  onLogout: () => void;
  userName?: string;
  dbData?: any;
  onNavigate?: (view: string) => void;
  onOpenSidebar?: () => void;
}

export default function TopNavbar({
  loggedInRole,
  currentUserRole,
  setCurrentUserRole,
  onLogout,
  userName,
  dbData,
  onNavigate,
  onOpenSidebar,
}: TopNavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);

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

  const isStudentOrParent = currentUserRole === 'student' || currentUserRole === 'parent';
  const announcements = dbData?.announcements || [];
  const unreadCount = announcements.filter((a: any) => !readIds.includes(a.id)).length;

  const trimmed = searchQuery.trim().toLowerCase();
  const searchResults: { id: string; title: string; subtitle: string; view: string }[] = [];

  if (trimmed.length > 0 && dbData) {
    if (!isStudentOrParent) {
      (dbData.students || []).forEach((s: any) => {
        const full = `${s.first_name} ${s.last_name} ${s.admission_number}`;
        if (full.toLowerCase().includes(trimmed)) {
          searchResults.push({
            id: `stu-${s.id}`,
            title: `${s.first_name} ${s.last_name}`,
            subtitle: `Student · ${s.admission_number}`,
            view: 'student-management',
          });
        }
      });
      (dbData.profiles || []).forEach((p: any) => {
        if (
          p.role !== 'student' &&
          p.role !== 'parent' &&
          `${p.full_name} ${p.email} ${p.role}`.toLowerCase().includes(trimmed)
        ) {
          searchResults.push({
            id: `staff-${p.id}`,
            title: p.full_name,
            subtitle: `${p.role.replace('_', ' ')} · ${p.email}`,
            view: currentUserRole === 'admin' ? 'user-management' : 'staff-management',
          });
        }
      });
      (dbData.classes || []).forEach((c: any) => {
        const lbl = `Grade ${c.grade} ${c.stream_name}`;
        if (lbl.toLowerCase().includes(trimmed)) {
          searchResults.push({
            id: `cls-${c.id}`,
            title: lbl,
            subtitle: 'Class & Stream',
            view: 'classes',
          });
        }
      });
      (dbData.subjects || []).forEach((sub: any) => {
        if (`${sub.subject_name} ${sub.subject_code}`.toLowerCase().includes(trimmed)) {
          searchResults.push({
            id: `sub-${sub.id}`,
            title: sub.subject_name,
            subtitle: `Subject · ${sub.subject_code}`,
            view: 'classes',
          });
        }
      });
    } else {
      const portalShortcuts = [
        { title: 'My Results', subtitle: 'View terminal academic scores', view: 'results-view' },
        { title: 'Bio Data', subtitle: 'Student personal & guardian info', view: 'bio-data' },
        { title: 'My Finances', subtitle: 'Fee statement & receipts', view: 'fees' },
        { title: 'My Registration', subtitle: 'Enrollment & class details', view: 'registration' },
      ];
      portalShortcuts.forEach((item, idx) => {
        if (`${item.title} ${item.subtitle}`.toLowerCase().includes(trimmed)) {
          searchResults.push({ id: `p-${idx}`, ...item });
        }
      });
    }

    announcements.forEach((a: any) => {
      if (`${a.title} ${a.message}`.toLowerCase().includes(trimmed)) {
        searchResults.push({
          id: `ann-${a.id}`,
          title: a.title,
          subtitle: `Announcement · ${a.published_at}`,
          view: 'announcements',
        });
      }
    });
  }

  return (
    <header className="no-print bg-white border-b border-slate-200 h-16 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        {onOpenSidebar && (
          <button
            type="button"
            onClick={onOpenSidebar}
            title="Open Navigation Menu"
            aria-label="Open Navigation Menu"
            className="lg:hidden p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {/* Search Input with Live Jump Results */}
        <div className="relative flex-1 min-w-0 max-w-xs sm:max-w-sm md:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isStudentOrParent ? 'Search results, fees...' : 'Search students, staff...'}
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              title="Clear search"
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {trimmed.length > 0 && (
            <div className="absolute left-0 top-full mt-2 w-full min-w-[240px] bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-72 overflow-y-auto divide-y divide-slate-100">
              {searchResults.length > 0 ? (
                searchResults.slice(0, 8).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate?.(item.view);
                      setSearchQuery('');
                    }}
                    className="w-full px-4 py-2.5 text-left hover:bg-sky-50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500 capitalize truncate">{item.subtitle}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-xs text-slate-400 text-center">No matching records found.</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right User Area */}
      <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 shrink-0">
        {/* Role / Account Access: Only Admin can switch into other accounts and back */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-50 border border-slate-200 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
          <span className="hidden sm:inline text-slate-400">Account:</span>
          {loggedInRole === 'admin' ? (
            <select
              value={currentUserRole}
              onChange={(e) => setCurrentUserRole(e.target.value)}
              aria-label="Switch Role View"
              className="bg-transparent font-bold text-sky-700 focus:outline-none cursor-pointer capitalize max-w-[105px] sm:max-w-[190px] md:max-w-none truncate"
            >
              {rolesList.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          ) : (
            <span className="font-bold text-sky-700 capitalize truncate max-w-[105px] sm:max-w-none">
              {currentUserRole.replace('_', ' ')}
            </span>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            title="View notifications"
            aria-label="View notifications"
            className="relative cursor-pointer bg-slate-50 border border-slate-200 p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-1.5rem))] bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <span className="text-xs font-black text-slate-900">Notifications</span>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setReadIds(announcements.map((a: any) => a.id));
                        showToast('All notifications marked as read', 'info');
                      }}
                      title="Mark all as read"
                      aria-label="Mark all as read"
                      className="p-1.5 text-sky-600 hover:bg-sky-100 rounded-lg cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    title="Close notifications"
                    aria-label="Close notifications"
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {announcements.length > 0 ? (
                  announcements.slice(0, 5).map((ann: any) => {
                    const isRead = readIds.includes(ann.id);
                    return (
                      <button
                        key={ann.id}
                        type="button"
                        onClick={() => {
                          if (!isRead) setReadIds([...readIds, ann.id]);
                          setShowNotifications(false);
                          onNavigate?.('announcements');
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                          isRead ? 'opacity-70' : 'bg-sky-50/40'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">{ann.title}</div>
                        <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{ann.message}</div>
                        <div className="text-[10px] text-slate-400 mt-1 tabular-nums">{ann.published_at}</div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400">No announcements available.</div>
                )}
              </div>

              <div className="p-2 border-t border-slate-100 bg-slate-50">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate?.('announcements');
                  }}
                  title="Open announcements"
                  aria-label="Open announcements"
                  className="w-full py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-2 sm:gap-3 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-sky-800 text-white font-black rounded-full flex items-center justify-center text-xs sm:text-sm shadow shrink-0">
            {(userName || currentUserRole)[0].toUpperCase()}
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-bold text-slate-900 capitalize">
              {userName || currentUserRole.replace('_', ' ')}
            </div>
            <div className="text-[10px] text-slate-500 font-medium capitalize">
              {currentUserRole.replace('_', ' ')}
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg ml-1 cursor-pointer"
            title="Log Out"
            aria-label="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
