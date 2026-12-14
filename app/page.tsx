'use client';
import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import TopNavbar from '@/components/TopNavbar';
import ShowcaseGrid from '@/components/ShowcaseGrid';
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
import { getDb, saveDb } from '@/lib/db';

export default function HomePage() {
  const [currentView, setCurrentView] = useState('admin-dashboard'); // Default to dashboard for PRMS style view
  const [currentUserRole, setCurrentUserRole] = useState('admin');
  const [dbData, setDbData] = useState<any>(() => getDb());

  const handleUpdateDb = (newData: any) => {
    setDbData(newData);
    saveDb(newData);
  };

  if (!dbData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-900 text-white">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-sky-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <div className="font-bold text-sm tracking-wide">Loading DigitalMinds School System...</div>
        </div>
      </div>
    );
  }

  // If showcase view, render ShowcaseGrid landing page directly
  if (currentView === 'showcase') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
        <main className="flex-1">
          <ShowcaseGrid onSelectSection={(sec) => setCurrentView(sec)} />
        </main>
      </div>
    );
  }

  if (currentView === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
        <main className="flex-1 pb-12 flex items-center justify-center">
          <LoginModule
            onLoginSuccess={(role) => {
              setCurrentUserRole(role);
              if (role === 'student' || role === 'parent') {
                setCurrentView('results-view');
              } else {
                setCurrentView('admin-dashboard');
              }
            }}
            setCurrentView={setCurrentView}
          />
        </main>
      </div>
    );
  }

  // PRMS Layout with Blue Sidebar and Top Nav for all Dashboards & Modules
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        currentUserRole={currentUserRole}
      />
      <div className="ml-64 flex-1 flex flex-col min-h-screen bg-slate-50">
        <TopNavbar
          currentUserRole={currentUserRole}
          setCurrentUserRole={(role) => {
            setCurrentUserRole(role);
            if (role === 'student' || role === 'parent') {
              setCurrentView('results-view');
            } else {
              setCurrentView('admin-dashboard');
            }
          }}
          setCurrentView={setCurrentView}
        />
        <main className="flex-1 p-6 overflow-y-auto">
          {(currentView === 'admin-dashboard' || currentView === 'classes' || currentView === 'timetable') && (
            <AdminDashboardModule
              currentView={currentView}
              setCurrentView={setCurrentView}
              dbData={dbData}
            />
          )}
          {currentView === 'user-management' && (
            <UserManagementModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
            />
          )}
          {currentView === 'student-management' && (
            <StudentManagementModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
            />
          )}
          {currentView === 'staff-management' && (
            <StaffManagementModule
              dbData={dbData}
              onUpdateDb={handleUpdateDb}
            />
          )}
          {currentView === 'attendance' && <AttendanceModule />}
          {currentView === 'exams' && <ExamsModule />}
          {currentView === 'fees' && <FeesModule />}
          {currentView === 'reports' && <ReportsModule />}
          {currentView === 'portal' && <PortalModule setCurrentView={setCurrentView} />}
          {currentView === 'results-view' && <ResultsModule />}
          {currentView === 'bio-data' && <BioDataView />}
          {currentView === 'registration' && <RegistrationView />}
          {currentView === 'announcements' && <AnnouncementsModule />}
          {currentView === 'settings' && <SettingsModule />}
        </main>
      </div>
    </div>
  );
}
