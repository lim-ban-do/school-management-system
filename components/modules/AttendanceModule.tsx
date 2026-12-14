'use client';
import React, { useState } from 'react';
import { CheckCircle2, Clock, XCircle, ShieldCheck, Printer, Download, BarChart3, X } from 'lucide-react';
import { downloadCsv, triggerPrint } from '@/lib/exportUtils';
import { showToast } from '@/lib/alerts';

interface AttendanceModuleProps {
  dbData?: any;
  onUpdateDb?: (newData: any) => void;
}

export default function AttendanceModule({ dbData, onUpdateDb }: AttendanceModuleProps) {
  const [gradeFilter, setGradeFilter] = useState('All Grades');
  const [term, setTerm] = useState('Term 1');
  const [selectedDate, setSelectedDate] = useState('2026-12-01');
  const [showReportModal, setShowReportModal] = useState(false);

  const students = dbData?.students || [];
  const enrollments = dbData?.enrollments || [];
  const classes = dbData?.classes || [];
  const attendanceRecords = dbData?.attendance || [];

  const resolvedRows = students.map((stu: any) => {
    const enr = enrollments.find((e: any) => e.student_id === stu.id);
    const cls = classes.find((c: any) => c.id === enr?.class_id);
    const gradeLabel = cls ? `Grade ${cls.grade}` : stu.grade || 'Grade 10';
    const streamLabel = cls ? cls.stream_name : stu.stream || 'Science';
    const att = attendanceRecords.find(
      (a: any) => a.enrollment_id === (enr?.id ?? stu.id) && a.attendance_date === selectedDate
    ) || attendanceRecords.find((a: any) => a.enrollment_id === (enr?.id ?? stu.id));

    const status = (att?.status || 'present') as 'present' | 'late' | 'absent' | 'excused';
    return {
      studentId: stu.id,
      enrollmentId: enr?.id ?? stu.id,
      name: `${stu.first_name} ${stu.last_name}`,
      admissionNo: stu.admission_number,
      gradeLabel,
      streamLabel,
      status,
      date: att?.attendance_date || selectedDate,
      attId: att?.id,
    };
  });

  const visibleRows = resolvedRows.filter(
    (r: any) => gradeFilter === 'All Grades' || r.gradeLabel === gradeFilter
  );

  const handleSetStatus = (row: any, newStatus: 'present' | 'late' | 'absent' | 'excused') => {
    if (!dbData || !onUpdateDb) return;
    const existingIdx = attendanceRecords.findIndex(
      (a: any) => a.enrollment_id === row.enrollmentId && a.attendance_date === selectedDate
    );

    let updatedAttendance;
    if (existingIdx >= 0) {
      updatedAttendance = attendanceRecords.map((a: any, i: number) =>
        i === existingIdx ? { ...a, status: newStatus } : a
      );
    } else {
      const nextId =
        attendanceRecords.reduce((max: number, r: any) => Math.max(max, Number(r.id) || 0), 0) + 1;
      updatedAttendance = [
        ...attendanceRecords,
        {
          id: nextId,
          enrollment_id: row.enrollmentId,
          attendance_date: selectedDate,
          status: newStatus,
          remarks: '',
        },
      ];
    }
    onUpdateDb({ ...dbData, attendance: updatedAttendance });
    showToast(`${row.name} marked ${newStatus}`);
  };

  const counts = {
    present: visibleRows.filter((r: any) => r.status === 'present').length,
    late: visibleRows.filter((r: any) => r.status === 'late').length,
    absent: visibleRows.filter((r: any) => r.status === 'absent').length,
    excused: visibleRows.filter((r: any) => r.status === 'excused').length,
  };

  const getStatusColor = (status: string) => {
    if (status === 'present') return 'text-emerald-700';
    if (status === 'late') return 'text-amber-700';
    if (status === 'absent') return 'text-rose-700';
    return 'text-[#0284c7]';
  };

  const handleExportCsv = () => {
    downloadCsv(
      `attendance-${selectedDate}.csv`,
      ['#', 'Student', 'Admission No.', 'Class', 'Status', 'Date'],
      visibleRows.map((r: any, idx: number) => [
        idx + 1,
        r.name,
        r.admissionNo,
        `${r.gradeLabel} - ${r.streamLabel}`,
        r.status.toUpperCase(),
        selectedDate,
      ])
    );
    showToast('Attendance register CSV downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Attendance Management</h1>
          <p className="text-xs text-slate-500 font-medium">Daily roll call and attendance registers for Zambian secondary classes</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap no-print">
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          >
            <option>All Grades</option>
            <option>Grade 10</option>
            <option>Grade 11</option>
            <option>Grade 12</option>
          </select>
          <select
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          >
            <option>Term 1</option>
            <option>Term 2</option>
            <option>Term 3</option>
          </select>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          />
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            title="View Attendance Summary Report"
            aria-label="View Attendance Summary Report"
            className="p-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export Attendance CSV"
            aria-label="Export Attendance CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Attendance Register"
            aria-label="Print Attendance Register"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Register · {gradeFilter} · {term}
          </span>
          <span className="text-xs text-slate-500 font-semibold tabular-nums">
            Date: {selectedDate} · Present: {counts.present} · Late: {counts.late} · Absent: {counts.absent}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Class</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right no-print">Mark Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
              {visibleRows.map((att: any, idx: number) => (
                <tr key={att.studentId} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{att.name}</td>
                  <td className="py-3.5 px-4">{att.gradeLabel} - {att.streamLabel}</td>
                  <td className={`py-3.5 px-4 font-bold capitalize ${getStatusColor(att.status)}`}>
                    {att.status}
                  </td>
                  <td className="py-3.5 px-4">{selectedDate}</td>
                  <td className="py-3.5 px-4 text-right no-print">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleSetStatus(att, 'present')}
                        title="Mark Present"
                        aria-label="Mark Present"
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          att.status === 'present'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetStatus(att, 'late')}
                        title="Mark Late"
                        aria-label="Mark Late"
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          att.status === 'late'
                            ? 'bg-amber-500 text-white'
                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetStatus(att, 'absent')}
                        title="Mark Absent"
                        aria-label="Mark Absent"
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          att.status === 'absent'
                            ? 'bg-rose-600 text-white'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetStatus(att, 'excused')}
                        title="Mark Excused"
                        aria-label="Mark Excused"
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          att.status === 'excused'
                            ? 'bg-[#0284c7] text-white'
                            : 'bg-sky-50 text-[#0284c7] hover:bg-sky-100'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    No students found in {gradeFilter}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attendance Summary Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-5 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Attendance Summary Report</h3>
                <p className="text-xs text-sky-100">{gradeFilter} · {term} · {selectedDate}</p>
              </div>
              <div className="flex items-center gap-1.5 no-print">
                <button
                  type="button"
                  onClick={() => triggerPrint()}
                  title="Print Summary"
                  aria-label="Print Summary"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-lg cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  title="Download CSV"
                  aria-label="Download CSV"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-lg cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  title="Close"
                  aria-label="Close"
                  className="p-1.5 text-sky-100 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4 text-center tabular-nums">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-2xl font-black text-emerald-700">{counts.present}</div>
                <div className="text-xs font-bold text-emerald-800 mt-0.5">Present</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                <div className="text-2xl font-black text-amber-700">{counts.late}</div>
                <div className="text-xs font-bold text-amber-800 mt-0.5">Late</div>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
                <div className="text-2xl font-black text-rose-700">{counts.absent}</div>
                <div className="text-xs font-bold text-rose-800 mt-0.5">Absent</div>
              </div>
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200">
                <div className="text-2xl font-black text-[#0284c7]">{counts.excused}</div>
                <div className="text-xs font-bold text-sky-800 mt-0.5">Excused</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
