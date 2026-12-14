'use client';
import React from 'react';
import { 
  GraduationCap, Lock, LayoutDashboard, Users, UserCheck, CalendarCheck, 
  FileSpreadsheet, DollarSign, BarChart3, User, BookOpen, 
  Bell, Settings, ExternalLink, ArrowRight, ShieldCheck, Zap, Smartphone, Cloud
} from 'lucide-react';

interface ShowcaseGridProps {
  onSelectSection: (sectionKey: string) => void;
}

export default function ShowcaseGrid({ onSelectSection }: ShowcaseGridProps) {
  const sections = [
    { key: 'admin-dashboard', title: '2. Admin Dashboard', icon: LayoutDashboard, color: 'from-indigo-600 to-blue-800', desc: 'Overview stats: 520 Students, 48 Staff, 12 Classes, K85,250 Fees Paid.' },
    { key: 'student-management', title: '3. Student Management', icon: Users, color: 'from-blue-700 to-cyan-700', desc: 'Add, view, and manage student admissions and profiles.' },
    { key: 'staff-management', title: '4. Staff Management', icon: UserCheck, color: 'from-sky-600 to-blue-800', desc: 'Manage teachers, employee numbers, job titles, and departments.' },
    { key: 'attendance', title: '5. Attendance Management', icon: CalendarCheck, color: 'from-emerald-600 to-teal-800', desc: 'Track daily attendance status (Present, Absent, Late, Excused).' },
    { key: 'exams', title: '6. Examinations & Results', icon: FileSpreadsheet, color: 'from-blue-600 to-sky-700', desc: 'Record exam scores, generate term reports, and print report cards.' },
    { key: 'fees', title: '7. Fees Management', icon: DollarSign, color: 'from-amber-600 to-orange-800', desc: 'Invoice tracking, fee records, and payment receipts (K4,800 / K3,600 / K1,200).' },
    { key: 'reports', title: '8. Reports', icon: BarChart3, color: 'from-purple-600 to-indigo-800', desc: 'Student lists, attendance analytics, fee summaries, and performance metrics.' },
    { key: 'portal', title: '9. Parent / Student Portal', icon: User, color: 'from-blue-600 to-indigo-600', desc: 'Personal dashboard for students and guardians with attendance and fees.' },
    { key: 'results-view', title: '10. Student View - Results', icon: BookOpen, color: 'from-teal-600 to-emerald-700', desc: 'Term 1, Term 2, and Term 3 subject grade breakdown.' },
    { key: 'announcements', title: '11. Announcements', icon: Bell, color: 'from-blue-700 to-indigo-900', desc: 'School re-opening notices, exam timetables, and fee deadlines.' },
    { key: 'settings', title: '12. Settings & Profile', icon: Settings, color: 'from-slate-700 to-blue-900', desc: 'Profile settings, password changes, and notification preferences.' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar matching reference image */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectSection('showcase')}>
            <div className="bg-sky-600 p-2.5 rounded-xl shadow-md text-white flex items-center justify-center">
              <GraduationCap className="w-7 h-7" />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tight">
              School Management System
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
            <a href="#home" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-sky-600 transition-colors">Home</a>
            <a href="#features" onClick={(e) => { e.preventDefault(); document.getElementById('showcase-features')?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-sky-600 transition-colors">About Us</a>
            <a href="#academics" onClick={(e) => { e.preventDefault(); onSelectSection('admin-dashboard'); }} className="hover:text-sky-600 transition-colors">Academics</a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById('showcase-footer')?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-sky-600 transition-colors">Contact Us</a>
          </nav>

          {/* Login Button */}
          <button
            onClick={() => onSelectSection('login')}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" /> Login
          </button>
        </div>
      </header>

      {/* Hero Section matching reference image */}
      <section className="relative bg-slate-900 text-white py-32 px-6 overflow-hidden flex items-center justify-center min-h-[550px]">
        {/* Background Library Image with dark overlay */}
        <div className="absolute inset-0 z-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: `url('https://picsum.photos/seed/schoollibrary/1920/1080')` }}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-slate-950/90 z-0"></div>

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            <span className="text-sky-400">School</span> <span className="italic font-normal">Management System</span>
          </h1>
          <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
            Automate your institution&apos;s complete lifecycle with our intuitive digital management platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onSelectSection('admin-dashboard')}
              className="w-full sm:w-auto bg-sky-500 hover:bg-sky-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all text-sm tracking-wider uppercase cursor-pointer"
            >
              LEARN MORE
            </button>
            <button
              onClick={() => onSelectSection('login')}
              className="w-full sm:w-auto bg-transparent hover:bg-white/10 text-white border-2 border-white/80 font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all text-sm tracking-wider uppercase cursor-pointer backdrop-blur-sm"
            >
              SIGN IN
            </button>
          </div>
        </div>
      </section>

      {/* Module Showcase Grid below */}
      <section id="showcase-features" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <span className="bg-sky-100 text-sky-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            Zambian Secondary School Modules
          </span>
          <h2 className="text-3xl font-black text-slate-900 mt-3">Explore System Portals & Features</h2>
          <p className="text-slate-600 text-sm mt-2">Click any module below to launch the live interactive interface.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.key}
                onClick={() => onSelectSection(sec.key)}
                className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 overflow-hidden flex flex-col group cursor-pointer transform hover:-translate-y-1"
              >
                <div className={`bg-gradient-to-r ${sec.color} p-4 text-white flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-sm tracking-wide">{sec.title}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <p className="text-slate-600 text-xs md:text-sm font-medium leading-relaxed">
                    {sec.desc}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-sky-600 group-hover:text-sky-700">
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer id="showcase-footer" className="bg-slate-900 text-white border-t border-slate-800 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6 flex-wrap justify-center text-xs md:text-sm font-medium text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Secure & Reliable</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Easy to Use</span>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-cyan-400" />
              <span>Mobile Friendly</span>
            </div>
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-sky-400" />
              <span>Cloud Ready</span>
            </div>
          </div>
          <div className="text-center md:text-right text-xs text-slate-400 font-medium">
            School Management System • Empowering Schools in Zambia 🇿🇲
          </div>
        </div>
      </footer>
    </div>
  );
}
