'use client';
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Sidebar from '@/components/Sidebar';
import TopNavbar from '@/components/TopNavbar';
import LoginModule from '@/components/modules/LoginModule';
import AdminDashboardModule from '@/components/modules/AdminDashboardModule';
import StudentManagementModule from '@/components/modules/StudentManagementModule';
import StaffManagementModule from '@/components/modules/StaffManagementModule';
import AttendanceModule from '@/components/modules/AttendanceModule';
import ExamsModule from '@/components/modules/ExamsModule';
import FeesModule from '@/components/modules/FeesModule';
import ReportsModule from '@/components/modules/ReportsModule';
import PortalModule from '@/components/modules/PortalModule';
import ResultsModule from '@/components/modules/ResultsModule';
import AnnouncementsModule from '@/components/modules/AnnouncementsModule';
import SettingsModule from '@/components/modules/SettingsModule';
import BioDataView from '@/components/modules/BioDataView';
import RegistrationView from '@/components/modules/RegistrationView';
import UserManagementModule from '@/components/modules/UserManagementModule';
import ClassesSubjectsModule from '@/components/modules/ClassesSubjectsModule';
import TimetableModule from '@/components/modules/TimetableModule';
import { getDb, getServerDb, saveDb, subscribeDb, type Profile, type SchoolDbData } from '@/lib/db';
import { confirmAction, showToast } from '@/lib/alerts';

export default function HomePage() {
  const [currentView, setCurrentView] = useState('login');
  const [loggedInProfile, setLoggedInProfile] = useState<Profile | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState('admin');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [dbMode, setDbMode] = useState<'supabase' | 'local'>('local');
  const [supabaseConfigured, setSupabaseConfigured] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const syncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const dbData = useSyncExternalStore(subscribeDb, getDb, getServerDb);

  // Sync public branding from Supabase on initial load when configured
  useEffect(() => {
    let active = true;
    fetch('/api/school?scope=public')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload) return;
        setDbMode(payload.mode === 'supabase' ? 'supabase' : 'local');
        setSupabaseConfigured(Boolean(payload.configured));
        if (payload.configured && payload.branding) {
          const current = getDb();
          saveDb({
            ...current,
            branding: {
              ...current.branding,
              ...payload.branding,
            },
          });
        }
      })
      .catch(() => {
        // Offline / local fallback works seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateDb = (newData: SchoolDbData) => {
    saveDb(newData);
    if (!authToken) return;

    const token = authToken;
    const body = JSON.stringify({ db: newData });

    syncQueueRef.current = syncQueueRef.current
      .catch(() => undefined)
      .then(async () => {
        try {
          const res = await fetch('/api/school', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body,
            keepalive: body.length < 60000,
          });
          const payload = await res.json().catch(() => null);
          if (!res.ok || (payload && payload.error)) {
            showToast(payload?.error || 'Could not sync changes to Supabase', 'error');
          }
        } catch {
          showToast('Network error syncing changes to Supabase', 'error');
        }
      });
  };

  const handleLoginSuccess = (
    profile: Profile,
    token: string,
    serverDb?: SchoolDbData,
    mode?: 'supabase' | 'local',
    configured?: boolean
  ) => {
    setAuthToken(token);
    if (mode) setDbMode(mode);
    if (configured !== undefined) setSupabaseConfigured(configured);
    if (serverDb && configured) {
      saveDb(serverDb);
    }
    setLoggedInProfile(profile);
    setCurrentUserRole(profile.role);
    if (profile.role === 'student' || profile.role === 'parent') {
      setCurrentView('results-view');
    } else {
      setCurrentView('admin-dashboard');
    }
  };

  const handleLogout = async () => {
    const ok = await confirmAction({
      title: 'Log Out?',
      text: 'You will be signed out and returned to the login screen.',
      confirmText: 'Log Out',
      confirmColor: '#0284c7',
    });
    if (!ok) return;
    setAuthToken(null);
    setLoggedInProfile(null);
    setCurrentView('login');
    showToast('Signed out successfully', 'info');
  };

  if (!dbData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-900 text-white">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-sky-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <div className="font-bold text-sm tracking-wide">Loading School Management System...</div>
        </div>
      </div>
    );
  }

  if (currentView === 'login' || !loggedInProfile) {
    return (
      <LoginModule
        branding={dbData.branding || { schoolName: 'School Management System', logoDataUrl: '' }}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const isStudentOrParent = currentUserRole === 'student' || currentUserRole === 'parent';

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans overflow-x-hidden">
      <Sidebar
        currentView={currentView}
        setCurrentView={(view) => {
          if (view === 'login') {
            handleLogout();
          } else {
            setCurrentView(view);
          }
        }}
        currentUserRole={currentUserRole}
        branding={dbData.branding}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="lg:ml-64 flex-1 min-w-0 flex flex-col min-h-screen bg-slate-50 print-container">
        <TopNavbar
          loggedInRole={loggedInProfile.role}
          currentUserRole={currentUserRole}
          setCurrentUserRole={(role) => {
            if (loggedInProfile.role !== 'admin') return;
            setCurrentUserRole(role);
            showToast(`Switched to ${role.replace('_', ' ')} view`, 'info');
            if (role === 'student' || role === 'parent') {
              setCurrentView('results-view');
            } else {
              setCurrentView('admin-dashboard');
            }
          }}
          onLogout={handleLogout}
          userName={loggedInProfile.full_name}
          dbData={dbData}
          onNavigate={setCurrentView}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-y-auto">
          {!isStudentOrParent && currentView === 'admin-dashboard' && (
            <AdminDashboardModule
              currentView={currentView}
              setCurrentView={setCurrentView}
              dbData={dbData}
            />
          )}
          {!isStudentOrParent && currentView === 'classes' && (
            <ClassesSubjectsModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
              currentUserRole={currentUserRole}
            />
          )}
          {!isStudentOrParent && currentView === 'timetable' && (
            <TimetableModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
              currentUserRole={currentUserRole}
            />
          )}
          {currentUserRole === 'admin' && currentView === 'user-management' && (
            <UserManagementModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
            />
          )}
          {!isStudentOrParent && currentView === 'student-management' && (
            <StudentManagementModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
            />
          )}
          {!isStudentOrParent && currentView === 'staff-management' && (
            <StaffManagementModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
            />
          )}
          {!isStudentOrParent && currentView === 'attendance' && (
            <AttendanceModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
            />
          )}
          {!isStudentOrParent && currentView === 'exams' && (
            <ExamsModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
              currentUserRole={currentUserRole}
              loggedInProfile={loggedInProfile}
            />
          )}
          {currentView === 'fees' && (
            <FeesModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
              readOnlyStudent={isStudentOrParent}
              studentName={loggedInProfile.role === 'student' ? loggedInProfile.full_name : 'John Banda'}
            />
          )}
          {!isStudentOrParent && currentView === 'reports' && (
            <ReportsModule dbData={dbData} />
          )}
          {currentView === 'portal' && <PortalModule setCurrentView={setCurrentView} />}
          {currentView === 'results-view' && (
            <ResultsModule
              dbData={dbData}
              loggedInProfile={loggedInProfile}
            />
          )}
          {currentView === 'bio-data' && (
            <BioDataView
              dbData={dbData}
              loggedInProfile={loggedInProfile}
            />
          )}
          {currentView === 'registration' && (
            <RegistrationView
              dbData={dbData}
              loggedInProfile={loggedInProfile}
            />
          )}
          {currentView === 'announcements' && (
            <AnnouncementsModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
              currentUserRole={currentUserRole}
            />
          )}
          {!isStudentOrParent && currentView === 'settings' && (
            <SettingsModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
              authToken={authToken}
              dbMode={dbMode}
              supabaseConfigured={supabaseConfigured}
            />
          )}
        </main>
      </div>
    </div>
  );
}
