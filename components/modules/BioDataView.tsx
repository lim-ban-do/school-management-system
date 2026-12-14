'use client';
import React from 'react';
import { Printer, Download } from 'lucide-react';
import { downloadHtmlDocument, triggerPrint } from '@/lib/exportUtils';
import { showToast } from '@/lib/alerts';
import type { Profile } from '@/lib/db';

interface BioDataViewProps {
  dbData?: any;
  loggedInProfile?: Profile | null;
}

export default function BioDataView({ dbData, loggedInProfile }: BioDataViewProps) {
  const students = dbData?.students || [];
  const guardians = dbData?.guardians || [];
  const enrollments = dbData?.enrollments || [];
  const classes = dbData?.classes || [];

  const stu =
    students.find((s: any) => s.profile_id === loggedInProfile?.id) ||
    students[0] || {
      first_name: 'John',
      middle_name: 'Mulenga',
      last_name: 'Banda',
      admission_number: 'ADM/2026/001',
      sex: 'Male',
      date_of_birth: '2010-04-12',
      address: 'Plot 45, Independence Ave, Lusaka',
    };

  const enr = enrollments.find((e: any) => e.student_id === stu.id);
  const cls = classes.find((c: any) => c.id === enr?.class_id);
  const classLabel = cls ? `Grade ${cls.grade} ${cls.stream_name}` : 'Grade 10 Science';
  const guardian = guardians[0] || { full_name: 'Banda Senior', phone: '+260 977000007' };
  const initials = `${stu.first_name?.[0] || 'J'}${stu.last_name?.[0] || 'B'}`.toUpperCase();
  const fullName = `${stu.first_name} ${stu.middle_name ? `${stu.middle_name} ` : ''}${stu.last_name}`;

  const handleDownloadBio = () => {
    downloadHtmlDocument(
      `bio-data-${stu.admission_number?.replace(/\//g, '-') || 'student'}.html`,
      `Bio Data — ${fullName}`,
      `<h1>${dbData?.branding?.schoolName || 'School Management System'}</h1>
       <p class="sub">Official Student Bio Data Sheet</p>
       <div class="meta">
         <div><strong>Full Name:</strong> ${fullName}</div>
         <div><strong>Admission No:</strong> ${stu.admission_number}</div>
         <div><strong>Class:</strong> ${classLabel}</div>
         <div><strong>Sex:</strong> ${stu.sex}</div>
         <div><strong>Date of Birth:</strong> ${stu.date_of_birth}</div>
         <div><strong>Address:</strong> ${stu.address}</div>
         <div><strong>Guardian:</strong> ${guardian.full_name}</div>
         <div><strong>Guardian Phone:</strong> ${guardian.phone}</div>
       </div>`
    );
    showToast('Bio data sheet downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Student Bio Data</h1>
          <p className="text-xs text-slate-500 font-medium">Official student profile and guardian records</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleDownloadBio}
            title="Download Bio Data"
            aria-label="Download Bio Data"
            className="p-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Bio Data"
            aria-label="Print Bio Data"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 space-y-6 print-card">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-sky-100 flex items-center justify-center font-black text-[#0284c7] text-2xl shadow-inner">
            {initials}
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">{fullName}</h3>
            <p className="text-xs text-[#0284c7] font-bold">
              Admission No: {stu.admission_number} · {classLabel}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">First Name:</span> <span className="font-bold text-slate-900 text-sm">{stu.first_name}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Middle Name:</span> <span className="font-bold text-slate-900 text-sm">{stu.middle_name || '—'}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Last Name:</span> <span className="font-bold text-slate-900 text-sm">{stu.last_name}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Sex:</span> <span className="font-bold text-slate-800">{stu.sex}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Date of Birth:</span> <span className="font-bold text-slate-800 tabular-nums">{stu.date_of_birth}</span></div>
          </div>
          <div className="space-y-4">
            <div><span className="text-slate-400 block mb-0.5">Home Address:</span> <span className="font-bold text-slate-800">{stu.address}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Parent / Guardian:</span> <span className="font-bold text-slate-800">{guardian.full_name}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Guardian Phone:</span> <span className="font-bold text-[#0284c7]">{guardian.phone}</span></div>
            <div><span className="text-slate-400 block mb-0.5">Relationship:</span> <span className="font-bold text-slate-800">Father</span></div>
            <div><span className="text-slate-400 block mb-0.5">School Email:</span> <span className="font-bold text-slate-800">{loggedInProfile?.email || 'john.banda@student.school.edu.zm'}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
