'use client';
import React, { useState } from 'react';
import { Download, Printer, Lock, CheckCircle2 } from 'lucide-react';
import { downloadHtmlDocument, triggerPrint } from '@/lib/exportUtils';
import { showToast } from '@/lib/alerts';
import { computeLetterGrade, evaluateClassTermResults } from '@/lib/resultsHelper';
import type { Profile } from '@/lib/db';

interface ResultsModuleProps {
  dbData?: any;
  loggedInProfile?: Profile | null;
}

export default function ResultsModule({ dbData, loggedInProfile }: ResultsModuleProps) {
  const [selectedTerm, setSelectedTerm] = useState('Term 1');

  const students = dbData?.students || [];
  const enrollments = dbData?.enrollments || [];
  const guardians = dbData?.guardians || [];
  const studentGuardians = dbData?.student_guardians || [];

  const matchedGuardian = guardians.find((g: any) => g.profile_id === loggedInProfile?.id);
  const guardianLink = matchedGuardian
    ? studentGuardians.find((sg: any) => sg.guardian_id === matchedGuardian.id)
    : null;

  const matchedStudent =
    students.find((s: any) => s.profile_id === loggedInProfile?.id) ||
    (guardianLink ? students.find((s: any) => s.id === guardianLink.student_id) : null) ||
    students[0] || {
      id: 1,
      first_name: 'John',
      last_name: 'Banda',
      admission_number: 'ADM/2026/001',
    };

  const enrollment = enrollments.find((e: any) => e.student_id === matchedStudent.id);
  const classId = enrollment?.class_id || 1;

  const fullName = `${matchedStudent.first_name} ${matchedStudent.last_name}`;
  const admissionNo = matchedStudent.admission_number || 'ADM/2026/001';
  const schoolName = dbData?.branding?.schoolName || 'School Management System';

  const evaluation = evaluateClassTermResults(dbData, selectedTerm, classId);
  const studentRow = evaluation.consolidatedRows.find((r) => r.studentId === matchedStudent.id);
  const isPublished = evaluation.isPublished;

  const handleDownload = () => {
    if (!isPublished || !studentRow) return;
    downloadHtmlDocument(
      `report-card-${admissionNo.replace(/\//g, '-')}-${selectedTerm.toLowerCase().replace(/\s+/g, '-')}.html`,
      `Report Card — ${fullName}`,
      `<h1>${schoolName}</h1>
       <p class="sub">Official Student Academic Report Card · ${selectedTerm} · ${evaluation.classLabel}</p>
       <div class="meta">
         <div><strong>Student:</strong> ${fullName}</div>
         <div><strong>Admission No:</strong> ${admissionNo}</div>
         <div><strong>Class:</strong> ${evaluation.classLabel}</div>
         <div><strong>Overall Grade:</strong> ${studentRow.grade} (${studentRow.average}%)</div>
       </div>
       <table>
         <thead><tr><th>Subject</th><th>Code</th><th>Score</th><th>Grade</th><th>Remark</th></tr></thead>
         <tbody>
           ${evaluation.subjectBreakdown
             .map((sb) => {
               const sc = studentRow.scoresBySubject[sb.subjectId];
               return `<tr>
                 <td>${sb.subjectName}</td>
                 <td>${sb.subjectCode}</td>
                 <td>${sc !== null ? `${sc}/100` : '—'}</td>
                 <td>${sc !== null ? computeLetterGrade(sc) : '—'}</td>
                 <td>${studentRow.remarksBySubject[sb.subjectId] || '—'}</td>
               </tr>`;
             })
             .join('')}
           <tr><th colspan="2">Total</th><th>${studentRow.total} / ${studentRow.maxTotal}</th><th colspan="2">Average: ${studentRow.average}% (Grade ${studentRow.grade})</th></tr>
         </tbody>
       </table>`
    );
    showToast('Report card downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Student Portal — My Results</h1>
          <p className="text-xs text-slate-500 font-medium">
            Student: {fullName} (Admission No: {admissionNo}) · {evaluation.classLabel}
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <select
            value={selectedTerm}
            onChange={(e) => setSelectedTerm(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          >
            <option value="Term 1">Term 1</option>
            <option value="Term 2">Term 2</option>
            <option value="Term 3">Term 3</option>
          </select>

          {isPublished && (
            <>
              <button
                type="button"
                onClick={handleDownload}
                title="Download Report Card"
                aria-label="Download Report Card"
                className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold p-2.5 rounded-xl flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => triggerPrint()}
                title="Print Report Card"
                aria-label="Print Report Card"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold p-2.5 rounded-xl flex items-center justify-center transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {!isPublished ? (
        <div className="bg-white p-10 rounded-2xl shadow-xs border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black text-slate-900">
            {selectedTerm} Results Not Published Yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Results for {evaluation.classLabel} ({selectedTerm}) will appear here as soon as all course marks are submitted and published by the School Administration.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Published Course Results · {selectedTerm}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 tabular-nums">
              <CheckCircle2 className="w-4 h-4" />
              Published on {evaluation.publishedRecord?.published_at} · Overall Grade {studentRow?.grade || '—'} ({studentRow?.average || 0}%)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Subject</th>
                  <th className="py-3.5 px-4">Code</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">Grade</th>
                  <th className="py-3.5 px-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                {evaluation.subjectBreakdown.map((sb) => {
                  const score = studentRow?.scoresBySubject[sb.subjectId] ?? null;
                  const remark = studentRow?.remarksBySubject[sb.subjectId] || '—';
                  return (
                    <tr key={sb.subjectId} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{sb.subjectName}</td>
                      <td className="py-3.5 px-4 font-mono text-[#0284c7] font-bold">{sb.subjectCode}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#0284c7]">
                        {score !== null ? `${score} / 100` : '—'}
                      </td>
                      <td className="py-3.5 px-4 font-black text-emerald-600">
                        {score !== null ? computeLetterGrade(score) : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{remark}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
