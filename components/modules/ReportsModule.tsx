'use client';
import React, { useState } from 'react';
import { Users, CalendarCheck, FileSpreadsheet, DollarSign, BookOpen, Award, Download, Printer, Eye, X } from 'lucide-react';
import { downloadCsv, triggerPrint } from '@/lib/exportUtils';
import { showToast } from '@/lib/alerts';
import { evaluateClassTermResults } from '@/lib/resultsHelper';

interface ReportsModuleProps {
  dbData?: any;
}

interface ReportDefinition {
  key: string;
  title: string;
  icon: any;
  desc: string;
  color: string;
  headers: string[];
  rows: (string | number)[][];
}

export default function ReportsModule({ dbData }: ReportsModuleProps) {
  const [previewReport, setPreviewReport] = useState<ReportDefinition | null>(null);

  const students = dbData?.students || [];
  const attendance = dbData?.attendance || [];
  const classes = dbData?.classes || [];
  const enrollments = dbData?.enrollments || [];
  const invoices = dbData?.invoices || [];
  const payments = dbData?.payments || [];
  const subjects = dbData?.subjects || [];
  const classSubjects = dbData?.class_subjects || [];

  const getStudentName = (enrId: number) => {
    const enr = enrollments.find((e: any) => e.id === enrId);
    const stu = students.find((s: any) => s.id === enr?.student_id);
    return stu ? `${stu.first_name} ${stu.last_name}` : `Student #${enrId}`;
  };

  const reports: ReportDefinition[] = [
    {
      key: 'students',
      title: 'Student List',
      icon: Users,
      desc: 'Complete roster of active students by grade and stream.',
      color: 'bg-[#0284c7]',
      headers: ['#', 'Full Name', 'Admission No.', 'Sex', 'Address', 'Status'],
      rows: students.map((s: any, idx: number) => [
        idx + 1,
        `${s.first_name} ${s.last_name}`,
        s.admission_number,
        s.sex || 'Male',
        s.address || 'Lusaka',
        s.status || 'active',
      ]),
    },
    {
      key: 'attendance',
      title: 'Attendance Report',
      icon: CalendarCheck,
      desc: 'Term attendance registers and absenteeism summaries.',
      color: 'bg-indigo-600',
      headers: ['#', 'Student', 'Date', 'Status', 'Remarks'],
      rows: attendance.map((a: any, idx: number) => [
        idx + 1,
        getStudentName(a.enrollment_id),
        a.attendance_date,
        String(a.status).toUpperCase(),
        a.remarks || '—',
      ]),
    },
    {
      key: 'results',
      title: 'Results Report',
      icon: FileSpreadsheet,
      desc: 'Examination scores and cumulative grade analytics.',
      color: 'bg-sky-600',
      headers: ['#', 'Student', 'Admission No.', 'Term 1 Avg', 'Grade'],
      rows: students.map((s: any, idx: number) => {
        const enr = enrollments.find((e: any) => e.student_id === s.id);
        const classEval = enr ? evaluateClassTermResults(dbData, 'Term 1', enr.class_id) : null;
        const row = classEval?.consolidatedRows.find((r) => r.studentId === s.id);
        return [
          idx + 1,
          `${s.first_name} ${s.last_name}`,
          s.admission_number,
          row && row.enteredSubjectsCount > 0 ? `${row.average}%` : 'Pending',
          row ? row.grade : '—',
        ];
      }),
    },
    {
      key: 'fees',
      title: 'Fee Summary',
      icon: DollarSign,
      desc: 'Bursary statements, revenue totals, and outstanding dues.',
      color: 'bg-amber-600',
      headers: ['#', 'Invoice No.', 'Student', 'Invoiced (ZMW)', 'Paid (ZMW)', 'Status'],
      rows: invoices.map((inv: any, idx: number) => {
        const paid = payments
          .filter((p: any) => p.invoice_id === inv.id)
          .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
        const total = inv.total_amount || 1200;
        return [idx + 1, inv.invoice_number, inv.student_name || getStudentName(inv.enrollment_id), total, paid, inv.status];
      }),
    },
    {
      key: 'classes',
      title: 'Class List',
      icon: BookOpen,
      desc: 'Stream lists, subject allocations, and enrolled pupil counts.',
      color: 'bg-teal-600',
      headers: ['#', 'Grade', 'Stream', 'Subjects', 'Enrolled Pupils'],
      rows: classes.map((c: any, idx: number) => [
        idx + 1,
        `Grade ${c.grade}`,
        c.stream_name,
        classSubjects.filter((cs: any) => cs.class_id === c.id).length,
        enrollments.filter((en: any) => en.class_id === c.id).length,
      ]),
    },
    {
      key: 'performance',
      title: 'Performance',
      icon: Award,
      desc: 'Subject curriculum overview and school-wide performance benchmarks.',
      color: 'bg-purple-600',
      headers: ['#', 'Subject Code', 'Subject Name', 'Classes Offered'],
      rows: subjects.map((sub: any, idx: number) => [
        idx + 1,
        sub.subject_code,
        sub.subject_name,
        classSubjects.filter((cs: any) => cs.subject_id === sub.id).length,
      ]),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Reports Center</h1>
          <p className="text-xs text-slate-500 font-medium">Generate, preview, print, and export official Zambian Ministry of Education reports</p>
        </div>
        <button
          type="button"
          onClick={() => triggerPrint()}
          title="Print Reports Summary"
          aria-label="Print Reports Summary"
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer no-print"
        >
          <Printer className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((rep) => {
          const Icon = rep.icon;
          return (
            <div key={rep.key} className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col justify-between hover:shadow-md transition-all print-card">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className={`${rep.color} text-white p-3 rounded-xl w-fit shadow-xs`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 tabular-nums">{rep.rows.length} rows</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{rep.title}</h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">{rep.desc}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-2 no-print">
                <button
                  type="button"
                  onClick={() => setPreviewReport(rep)}
                  title={`Preview ${rep.title}`}
                  aria-label={`Preview ${rep.title}`}
                  className="p-2.5 bg-sky-50 hover:bg-sky-100 text-[#0284c7] rounded-xl transition-colors cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewReport(rep);
                    setTimeout(() => triggerPrint(), 150);
                  }}
                  title={`Print ${rep.title}`}
                  aria-label={`Print ${rep.title}`}
                  className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadCsv(`${rep.key}-report.csv`, rep.headers, rep.rows);
                    showToast(`${rep.title} CSV downloaded`);
                  }}
                  title={`Download ${rep.title} CSV`}
                  aria-label={`Download ${rep.title} CSV`}
                  className="p-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Report Preview Modal */}
      {previewReport && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="bg-[#0284c7] p-5 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-bold">{previewReport.title}</h3>
                <p className="text-xs text-sky-100">{previewReport.desc}</p>
              </div>
              <div className="flex items-center gap-1.5 no-print">
                <button
                  type="button"
                  onClick={() => triggerPrint()}
                  title="Print Report"
                  aria-label="Print Report"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadCsv(`${previewReport.key}-report.csv`, previewReport.headers, previewReport.rows);
                    showToast(`${previewReport.title} CSV downloaded`);
                  }}
                  title="Download CSV"
                  aria-label="Download CSV"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewReport(null)}
                  title="Close Preview"
                  aria-label="Close Preview"
                  className="p-1.5 text-sky-100 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-5 overflow-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase">
                    {previewReport.headers.map((h) => (
                      <th key={h} className="py-3 px-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                  {previewReport.rows.map((r, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50">
                      {r.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2.5 px-3">{cell}</td>
                      ))}
                    </tr>
                  ))}
                  {previewReport.rows.length === 0 && (
                    <tr>
                      <td colSpan={previewReport.headers.length} className="py-8 text-center text-slate-400">
                        No records available for this report.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
