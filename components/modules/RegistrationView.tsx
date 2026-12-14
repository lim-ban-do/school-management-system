'use client';
import React from 'react';
import { CheckCircle2, Printer, Download } from 'lucide-react';
import { downloadHtmlDocument, triggerPrint } from '@/lib/exportUtils';
import { showToast } from '@/lib/alerts';
import type { Profile } from '@/lib/db';

interface RegistrationViewProps {
  dbData?: any;
  loggedInProfile?: Profile | null;
}

export default function RegistrationView({ dbData, loggedInProfile }: RegistrationViewProps) {
  const students = dbData?.students || [];
  const enrollments = dbData?.enrollments || [];
  const classes = dbData?.classes || [];
  const profiles = dbData?.profiles || [];

  const stu =
    students.find((s: any) => s.profile_id === loggedInProfile?.id) ||
    students[0] || {
      id: 1,
      first_name: 'John',
      last_name: 'Banda',
      admission_number: 'ADM/2026/001',
      enrollment_date: '2026-01-12',
    };

  const enr = enrollments.find((e: any) => e.student_id === stu.id);
  const cls = classes.find((c: any) => c.id === enr?.class_id);
  const teacher = profiles.find((p: any) => p.id === cls?.class_teacher_id);
  const schoolName = dbData?.branding?.schoolName || 'School Management System';
  const classStream = cls ? `Grade ${cls.grade} - ${cls.stream_name} Stream` : 'Grade 10 - Science Stream';

  const handleDownloadReg = () => {
    downloadHtmlDocument(
      `registration-${stu.admission_number?.replace(/\//g, '-') || 'student'}.html`,
      `Registration Confirmation — ${stu.first_name} ${stu.last_name}`,
      `<h1>${schoolName}</h1>
       <p class="sub">2026 Academic Year Enrollment Confirmation</p>
       <div class="meta">
         <div><strong>Student:</strong> ${stu.first_name} ${stu.last_name}</div>
         <div><strong>Admission No:</strong> ${stu.admission_number}</div>
         <div><strong>Class &amp; Stream:</strong> ${classStream}</div>
         <div><strong>Enrollment Date:</strong> ${stu.enrollment_date || '2026-01-12'}</div>
         <div><strong>Class Teacher:</strong> ${teacher?.full_name || 'Mr. Chisala'}</div>
         <div><strong>Status:</strong> Active Enrolled</div>
       </div>`
    );
    showToast('Registration slip downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">My Registration &amp; Enrolment</h1>
          <p className="text-xs text-slate-500 font-medium">Academic year registration and class assignment records</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleDownloadReg}
            title="Download Registration Slip"
            aria-label="Download Registration Slip"
            className="p-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Registration Slip"
            aria-label="Print Registration Slip"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 space-y-6 print-card">
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            {stu.first_name} {stu.last_name} is officially registered and enrolled for the 2026 Academic Year at {schoolName}.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">Academic Year:</span> <span className="font-bold text-slate-900 text-sm">2026 Academic Year</span></div>
            <div><span className="text-slate-400 block mb-0.5">Enrolled Class &amp; Stream:</span> <span className="font-bold text-[#0284c7] text-sm">{classStream}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Admission Number:</span> <span className="font-bold text-slate-800 font-mono">{stu.admission_number}</span></div>
          </div>
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">Enrollment Date:</span> <span className="font-bold text-slate-800 tabular-nums">{stu.enrollment_date || '2026-01-12'}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Class Teacher:</span> <span className="font-bold text-slate-800">{teacher?.full_name || 'Mr. Chisala'}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Status:</span> <span className="font-bold text-emerald-700">Active Enrolled</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
