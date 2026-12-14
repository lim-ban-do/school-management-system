'use client';
import React, { useState } from 'react';
import {
  Printer, Download, RefreshCw, Save, CheckCircle2,
  AlertTriangle, Send, RotateCcw, BookOpen, FileSpreadsheet, X, Eye
} from 'lucide-react';
import { downloadCsv, downloadHtmlDocument, triggerPrint } from '@/lib/exportUtils';
import { confirmAction, showError, showSuccess, showToast } from '@/lib/alerts';
import {
  computeLetterGrade,
  evaluateClassTermResults,
  type ClassTermResultStatus,
  type ConsolidatedStudentRow,
} from '@/lib/resultsHelper';
import type { CourseResultEntry, Profile } from '@/lib/db';

interface ExamsModuleProps {
  dbData?: any;
  onUpdateDb?: (newData: any) => void;
  currentUserRole?: string;
  loggedInProfile?: Profile | null;
  initialTerm?: string;
  initialClassId?: number;
}

export default function ExamsModule({
  dbData,
  onUpdateDb,
  currentUserRole = 'admin',
  loggedInProfile,
  initialTerm = 'Term 1',
  initialClassId,
}: ExamsModuleProps) {
  const classes = dbData?.classes || [];
  const subjects = dbData?.subjects || [];
  const classSubjects = dbData?.class_subjects || [];
  const enrollments = dbData?.enrollments || [];
  const courseResults: CourseResultEntry[] = dbData?.course_results || [];
  const publishedResults = dbData?.published_results || [];

  const isPrivilegedManager = ['admin', 'headteacher', 'deputy_headteacher'].includes(currentUserRole);
  const canPublish = ['admin', 'headteacher'].includes(currentUserRole);

  // Determine which classes & courses this user can enter marks for
  const classesWithStudents = classes.filter((c: any) =>
    enrollments.some((e: any) => e.class_id === c.id && e.status === 'enrolled')
  );
  const availableClasses = classesWithStudents.length > 0 ? classesWithStudents : classes;

  const [activeTab, setActiveTab] = useState<'entry' | 'consolidated' | 'publication'>('entry');
  const [pubTermFilter, setPubTermFilter] = useState<string>('All Terms');
  const [previewStatus, setPreviewStatus] = useState<ClassTermResultStatus | null>(null);
  const [term, setTerm] = useState<string>(initialTerm);
  const [selectedClassId, setSelectedClassId] = useState<number>(
    initialClassId || availableClasses[0]?.id || 1
  );

  // Courses in the selected class
  const classCourseAssignments = classSubjects.filter((cs: any) => cs.class_id === selectedClassId);
  // If user is a teacher/class_teacher (and not admin previewing), show their assigned courses first (or if admin switched to teacher role, match p-teacher1 / p-classteacher cleanly)
  const effectiveTeacherId =
    loggedInProfile?.role === 'admin' && currentUserRole === 'teacher'
      ? 'p-teacher1'
      : loggedInProfile?.role === 'admin' && currentUserRole === 'class_teacher'
      ? 'p-classteacher'
      : loggedInProfile?.id;

  const editableCourses = isPrivilegedManager
    ? classCourseAssignments
    : classCourseAssignments.filter((cs: any) => cs.teacher_id === effectiveTeacherId);

  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(
    editableCourses[0]?.subject_id || classCourseAssignments[0]?.subject_id || 1
  );

  // Keep selectedSubjectId valid when class changes
  const activeSubjectId = editableCourses.some((cs: any) => cs.subject_id === selectedSubjectId)
    ? selectedSubjectId
    : editableCourses[0]?.subject_id || classCourseAssignments[0]?.subject_id || 1;

  // Draft edits per `${term}__${classId}__${subjectId}__${studentId}`
  const [draftScores, setDraftScores] = useState<Record<string, string>>({});
  const [draftRemarks, setDraftRemarks] = useState<Record<string, string>>({});
  const [printingStudent, setPrintingStudent] = useState<ConsolidatedStudentRow | null>(null);

  const evaluation = evaluateClassTermResults(dbData, term, selectedClassId);
  const activeSubjectInfo = subjects.find((s: any) => s.id === activeSubjectId);
  const activeCourseSummary = evaluation.subjectBreakdown.find((sb) => sb.subjectId === activeSubjectId);

  const getCellKey = (studentId: number) =>
    `${term}__${selectedClassId}__${activeSubjectId}__${studentId}`;

  const getScoreValue = (studentId: number): string => {
    const key = getCellKey(studentId);
    if (draftScores[key] !== undefined) return draftScores[key];
    const existing = courseResults.find((cr) => cr.id === key);
    return existing ? String(existing.score) : '';
  };

  const getRemarkValue = (studentId: number): string => {
    const key = getCellKey(studentId);
    if (draftRemarks[key] !== undefined) return draftRemarks[key];
    const existing = courseResults.find((cr) => cr.id === key);
    return existing?.remarks || '';
  };

  const handleSaveCourseMarks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbData || !onUpdateDb) return;

    const today = new Date().toISOString().split('T')[0];
    const actorId = effectiveTeacherId || loggedInProfile?.id || 'p-admin';
    const actorName =
      loggedInProfile?.role === 'admin' && currentUserRole === 'teacher'
        ? 'Mr. Chisala'
        : loggedInProfile?.role === 'admin' && currentUserRole === 'class_teacher'
        ? 'Mrs. Mwale'
        : loggedInProfile?.full_name || 'Administrator';

    const updatedMap = new Map<string, CourseResultEntry>(
      courseResults.map((cr) => [cr.id, cr])
    );

    let savedCount = 0;
    let invalidScore = false;

    evaluation.consolidatedRows.forEach((row) => {
      const key = getCellKey(row.studentId);
      const rawScore = getScoreValue(row.studentId).trim();
      const rawRemark = getRemarkValue(row.studentId).trim();

      if (rawScore === '') {
        return;
      }
      const numScore = Number(rawScore);
      if (Number.isNaN(numScore) || numScore < 0 || numScore > 100) {
        invalidScore = true;
        return;
      }

      savedCount += 1;
      updatedMap.set(key, {
        id: key,
        term,
        class_id: selectedClassId,
        subject_id: activeSubjectId,
        student_id: row.studentId,
        score: numScore,
        remarks: rawRemark || (numScore >= 80 ? 'Distinction' : numScore >= 60 ? 'Good' : 'Satisfactory'),
        entered_by_id: actorId,
        entered_by_name: actorName,
        updated_at: today,
      });
    });

    if (invalidScore) {
      showError('Invalid Score', 'All entered course marks must be numbers between 0 and 100.');
      return;
    }

    if (savedCount === 0) {
      showError('No Marks Entered', 'Enter at least one student score before saving.');
      return;
    }

    onUpdateDb({
      ...dbData,
      course_results: Array.from(updatedMap.values()),
    });

    // Clear drafts for this course since they are now persisted
    const nextDraftScores = { ...draftScores };
    const nextDraftRemarks = { ...draftRemarks };
    evaluation.consolidatedRows.forEach((row) => {
      const key = getCellKey(row.studentId);
      delete nextDraftScores[key];
      delete nextDraftRemarks[key];
    });
    setDraftScores(nextDraftScores);
    setDraftRemarks(nextDraftRemarks);

    showSuccess(
      'Course Results Saved',
      `${activeSubjectInfo?.subject_name || 'Course'} results for ${evaluation.classLabel} (${term}) are now on the consolidated result form.`
    );
    setActiveTab('consolidated');
  };

  const publishClassTerm = async (target: ClassTermResultStatus) => {
    if (!dbData || !onUpdateDb || !canPublish) return;
    const pubId = `${target.term}__${target.classId}`;

    if (target.isPublished) {
      const ok = await confirmAction({
        title: 'Unpublish Results?',
        text: `Hide ${target.classLabel} (${target.term}) results from student and parent portals?`,
        confirmText: 'Unpublish',
      });
      if (!ok) return;
      onUpdateDb({
        ...dbData,
        published_results: publishedResults.filter((p: any) => p.id !== pubId),
      });
      showToast(`${target.classLabel} (${target.term}) unpublished`, 'info');
      return;
    }

    if (!target.isFull) {
      const missingCourses = target.subjectBreakdown
        .filter((sb) => !sb.isComplete)
        .map((sb) => `${sb.subjectName} (${sb.enteredCount}/${sb.expectedCount})`)
        .join(', ');
      showError(
        'Results Not Full Yet',
        `All course marks must be entered before publishing. Missing: ${missingCourses || 'No courses assigned'}.`
      );
      return;
    }

    const ok = await confirmAction({
      title: 'Publish Full Results?',
      text: `Publish complete ${target.term} results for ${target.classLabel} to all student and parent portals?`,
      confirmText: 'Publish Results',
      confirmColor: '#059669',
    });
    if (!ok) return;

    const newPub = {
      id: pubId,
      term: target.term,
      class_id: target.classId,
      published_by: loggedInProfile?.full_name || 'Administrator',
      published_at: new Date().toISOString().split('T')[0],
    };
    onUpdateDb({
      ...dbData,
      published_results: [...publishedResults, newPub],
    });
    showSuccess(
      'Results Published',
      `${target.classLabel} (${target.term}) results are now live for students and parents.`
    );
  };

  const handlePublishToggle = () => publishClassTerm(evaluation);

  const pubTerms = pubTermFilter === 'All Terms' ? ['Term 1', 'Term 2', 'Term 3'] : [pubTermFilter];
  const publicationQueue: ClassTermResultStatus[] = [];
  pubTerms.forEach((t) => {
    availableClasses.forEach((c: any) => {
      publicationQueue.push(evaluateClassTermResults(dbData, t, c.id));
    });
  });
  const fullReadyCount = publicationQueue.filter((item) => item.isFull && !item.isPublished).length;
  const publishedCount = publicationQueue.filter((item) => item.isPublished).length;

  const handleExportCsv = () => {
    const subjHeaders = evaluation.subjectBreakdown.map((sb) => `${sb.subjectName} (${sb.subjectCode})`);
    downloadCsv(
      `consolidated-results-${evaluation.classLabel.toLowerCase().replace(/\s+/g, '-')}-${term.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['#', 'Student', 'Admission No.', ...subjHeaders, 'Total', 'Average %', 'Grade', 'Status'],
      evaluation.consolidatedRows.map((row, idx) => [
        idx + 1,
        row.name,
        row.admissionNo,
        ...evaluation.subjectBreakdown.map((sb) => row.scoresBySubject[sb.subjectId] ?? '—'),
        `${row.total}/${row.maxTotal}`,
        `${row.average}%`,
        row.grade,
        row.isComplete ? 'Full' : 'Incomplete',
      ])
    );
    showToast('Consolidated result sheet CSV downloaded');
  };

  const handleDownloadReportCard = (row: ConsolidatedStudentRow) => {
    const schoolName = dbData?.branding?.schoolName || 'School Management System';
    downloadHtmlDocument(
      `report-card-${row.name.toLowerCase().replace(/\s+/g, '-')}-${term.toLowerCase().replace(/\s+/g, '-')}.html`,
      `Report Card — ${row.name}`,
      `<h1>${schoolName}</h1>
       <p class="sub">Official Student Examination Report Card · ${term} · ${evaluation.classLabel}</p>
       <div class="meta">
         <div><strong>Student Name:</strong> ${row.name}</div>
         <div><strong>Admission No:</strong> ${row.admissionNo}</div>
         <div><strong>Class:</strong> ${evaluation.classLabel}</div>
         <div><strong>Overall Grade:</strong> ${row.grade} (${row.average}%)</div>
       </div>
       <table>
         <thead><tr><th>Subject</th><th>Code</th><th>Score</th><th>Grade</th><th>Remark</th></tr></thead>
         <tbody>
           ${evaluation.subjectBreakdown
             .map((sb) => {
               const sc = row.scoresBySubject[sb.subjectId];
               return `<tr>
                 <td>${sb.subjectName}</td>
                 <td>${sb.subjectCode}</td>
                 <td>${sc !== null ? `${sc} / 100` : 'Pending'}</td>
                 <td>${sc !== null ? computeLetterGrade(sc) : '—'}</td>
                 <td>${row.remarksBySubject[sb.subjectId] || '—'}</td>
               </tr>`;
             })
             .join('')}
           <tr><th colspan="2">Total</th><th>${row.total} / ${row.maxTotal}</th><th colspan="2">Average: ${row.average}% (Grade ${row.grade})</th></tr>
         </tbody>
       </table>`
    );
    showToast(`Report card downloaded for ${row.name}`);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Examinations &amp; Course Results</h1>
          <p className="text-xs text-slate-500 font-medium">
            Teachers &amp; Admin enter course marks onto the same consolidated result form before full results are published.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap no-print">
          <select
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          >
            <option value="Term 1">Term 1</option>
            <option value="Term 2">Term 2</option>
            <option value="Term 3">Term 3</option>
          </select>

          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(Number(e.target.value))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          >
            {availableClasses.map((c: any) => (
              <option key={c.id} value={c.id}>
                Grade {c.grade} - {c.stream_name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => showToast(`Refreshed ${evaluation.classLabel} (${term}) — ${evaluation.completionPct}% complete`, 'info')}
            title="Refresh Result Totals"
            aria-label="Refresh Result Totals"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            title="Export Consolidated Results CSV"
            aria-label="Export Consolidated Results CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Result Form"
            aria-label="Print Result Form"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>

          {canPublish && (
            <button
              type="button"
              onClick={handlePublishToggle}
              title={evaluation.isPublished ? 'Unpublish Results' : 'Publish Full Results'}
              aria-label={evaluation.isPublished ? 'Unpublish Results' : 'Publish Full Results'}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer ${
                evaluation.isPublished
                  ? 'bg-slate-800 hover:bg-slate-900 text-white'
                  : evaluation.isFull
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-800'
              }`}
            >
              {evaluation.isPublished ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Unpublish</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Full Results</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mode Switch Tabs + Completion Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('entry')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'entry' ? 'bg-white text-[#0284c7] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Enter Course Results</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('consolidated')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'consolidated' ? 'bg-white text-[#0284c7] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Consolidated Result Form</span>
          </button>
          {isPrivilegedManager && (
            <button
              type="button"
              onClick={() => setActiveTab('publication')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'publication' ? 'bg-white text-[#0284c7] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Results Publication Center</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs tabular-nums flex-wrap">
          <span className="font-semibold text-slate-600">
            Marks Submitted: <strong className="text-slate-900">{evaluation.enteredCells} / {evaluation.totalRequiredCells}</strong> ({evaluation.completionPct}%)
          </span>
          {evaluation.isFull ? (
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              {evaluation.isPublished ? 'Full · Published' : 'Full · Ready to Publish'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-bold text-amber-700">
              <AlertTriangle className="w-4 h-4" />
              Incomplete
            </span>
          )}
        </div>
      </div>

      {/* TAB 1: Course Marks Entry (Teacher / Admin) */}
      {activeTab === 'entry' && (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-black text-slate-900">
                Course Mark Sheet · {evaluation.classLabel} · {term}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isPrivilegedManager
                  ? 'Select any course offered in this class to enter or update marks.'
                  : 'Select your assigned course to enter marks. Saved scores update the consolidated result form.'}
              </p>
            </div>

            {editableCourses.length > 0 ? (
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-slate-600">Course:</label>
                <select
                  value={activeSubjectId}
                  onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-[#0284c7]"
                >
                  {editableCourses.map((cs: any) => {
                    const subj = subjects.find((s: any) => s.id === cs.subject_id);
                    const sum = evaluation.subjectBreakdown.find((sb) => sb.subjectId === cs.subject_id);
                    return (
                      <option key={cs.id} value={cs.subject_id}>
                        {subj?.subject_name} ({subj?.subject_code}) — {sum?.enteredCount || 0}/{sum?.expectedCount || 0}
                      </option>
                    );
                  })}
                </select>
              </div>
            ) : null}
          </div>

          {editableCourses.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-bold text-slate-700">
                No courses assigned to your account in {evaluation.classLabel}.
              </p>
              <p className="text-xs text-slate-500">
                Switch to another class above or ask the Administrator to assign a course in Classes &amp; Subjects.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSaveCourseMarks}>
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">
                  Subject: <span className="text-[#0284c7]">{activeSubjectInfo?.subject_name}</span> · Assigned Teacher: {activeCourseSummary?.teacherName || 'Staff'}
                </span>
                <span className="font-semibold text-slate-500 tabular-nums">
                  {activeCourseSummary?.enteredCount || 0} / {activeCourseSummary?.expectedCount || 0} entered
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Admission No.</th>
                      <th className="py-3 px-4 w-36">Score (/100)</th>
                      <th className="py-3 px-4">Grade</th>
                      <th className="py-3 px-4">Teacher Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                    {evaluation.consolidatedRows.map((row, idx) => {
                      const val = getScoreValue(row.studentId);
                      const numVal = val !== '' ? Number(val) : null;
                      const letter = numVal !== null && !Number.isNaN(numVal) ? computeLetterGrade(numVal) : '—';
                      return (
                        <tr key={row.studentId} className="hover:bg-slate-50">
                          <td className="py-3 px-4 text-slate-400 font-bold">{idx + 1}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{row.name}</td>
                          <td className="py-3 px-4 font-mono text-[#0284c7]">{row.admissionNo}</td>
                          <td className="py-3 px-4">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step="1"
                              placeholder="0 - 100"
                              value={val}
                              onChange={(e) =>
                                setDraftScores((prev) => ({
                                  ...prev,
                                  [getCellKey(row.studentId)]: e.target.value,
                                }))
                              }
                              className="w-28 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                            />
                          </td>
                          <td className="py-3 px-4 font-black text-emerald-700">{letter}</td>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              placeholder="Optional remark"
                              value={getRemarkValue(row.studentId)}
                              onChange={(e) =>
                                setDraftRemarks((prev) => ({
                                  ...prev,
                                  [getCellKey(row.studentId)]: e.target.value,
                                }))
                              }
                              className="w-full max-w-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </td>
                        </tr>
                      );
                    })}
                    {evaluation.consolidatedRows.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          No students enrolled in {evaluation.classLabel}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {evaluation.consolidatedRows.length > 0 && (
                <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Saved scores immediately update the Consolidated Result Form.
                  </span>
                  <button
                    type="submit"
                    className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xs cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Course Results</span>
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      )}

      {/* TAB 2: Consolidated Result Form (All Subjects Combined) */}
      {activeTab === 'consolidated' && (
        <div className="space-y-4">
          {/* Course Submission Readiness Strip */}
          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 print-card">
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Course Submissions for {evaluation.classLabel} · {term}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {evaluation.subjectBreakdown.map((sb) => {
                const canEditThis =
                  isPrivilegedManager || sb.teacherId === effectiveTeacherId;
                return (
                  <button
                    key={sb.subjectId}
                    type="button"
                    onClick={() => {
                      if (canEditThis) {
                        setSelectedSubjectId(sb.subjectId);
                        setActiveTab('entry');
                      } else {
                        showToast(`Assigned to ${sb.teacherName}`, 'info');
                      }
                    }}
                    className="text-left p-3 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#0284c7] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{sb.subjectName}</span>
                      <span
                        className={`text-[11px] font-black tabular-nums ${
                          sb.isComplete ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {sb.enteredCount}/{sb.expectedCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {sb.teacherName} · {sb.isComplete ? 'Complete' : 'Pending'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Consolidated Student Table */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Consolidated Result Form · {evaluation.classLabel} · {term}
              </span>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                {evaluation.consolidatedRows.length} pupils · {evaluation.subjectsCount} subjects
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">#</th>
                    <th className="py-3.5 px-4">Student</th>
                    {evaluation.subjectBreakdown.map((sb) => (
                      <th key={sb.subjectId} className="py-3.5 px-3 text-center">
                        <div>{sb.subjectCode}</div>
                      </th>
                    ))}
                    <th className="py-3.5 px-4 text-right">Total</th>
                    <th className="py-3.5 px-4 text-right">Avg</th>
                    <th className="py-3.5 px-4 text-center">Grade</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right no-print">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                  {evaluation.consolidatedRows.map((row, idx) => (
                    <tr key={row.studentId} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{row.name}</div>
                        <div className="text-[10px] font-mono text-slate-400">{row.admissionNo}</div>
                      </td>
                      {evaluation.subjectBreakdown.map((sb) => {
                        const sc = row.scoresBySubject[sb.subjectId];
                        return (
                          <td key={sb.subjectId} className="py-3.5 px-3 text-center font-semibold">
                            {sc !== null ? (
                              <span className="text-[#0284c7]">{sc}</span>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="py-3.5 px-4 text-right font-black text-slate-900">
                        {row.total} / {row.maxTotal}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold">{row.average}%</td>
                      <td className="py-3.5 px-4 text-center font-black text-emerald-700">{row.grade}</td>
                      <td className="py-3.5 px-4 font-bold">
                        {row.isComplete ? (
                          <span className="text-emerald-700">Full</span>
                        ) : (
                          <span className="text-amber-700">
                            {row.enteredSubjectsCount}/{row.totalSubjectsCount}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right no-print">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPrintingStudent(row)}
                            title="Print Student Report Card"
                            aria-label="Print Student Report Card"
                            className="p-2 bg-sky-50 text-[#0284c7] hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadReportCard(row)}
                            title="Download Report Card"
                            aria-label="Download Report Card"
                            className="p-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {evaluation.consolidatedRows.length === 0 && (
                    <tr>
                      <td colSpan={evaluation.subjectBreakdown.length + 7} className="py-8 text-center text-slate-400">
                        No students enrolled in {evaluation.classLabel}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Results Publication Center */}
      {activeTab === 'publication' && isPrivilegedManager && (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-black text-slate-900">Results Publication Center</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Review course completion per class and publish result forms once all courses are full ({fullReadyCount} full ready · {publishedCount} published).
              </p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <select
                value={pubTermFilter}
                onChange={(e) => setPubTermFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              >
                <option value="All Terms">All Terms</option>
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Term</th>
                  <th className="py-3 px-4">Class &amp; Stream</th>
                  <th className="py-3 px-4">Course Marks</th>
                  <th className="py-3 px-4">Form Status</th>
                  <th className="py-3 px-4">Publication</th>
                  <th className="py-3 px-4 text-right no-print">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                {publicationQueue.map((item) => {
                  const missingCourses = item.subjectBreakdown
                    .filter((sb) => !sb.isComplete)
                    .map((sb) => sb.subjectName);

                  return (
                    <tr key={`${item.term}-${item.classId}`} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{item.term}</td>
                      <td className="py-3.5 px-4 font-bold text-[#0284c7]">{item.classLabel}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          {item.enteredCells} / {item.totalRequiredCells} ({item.completionPct}%)
                        </div>
                        {missingCourses.length > 0 && (
                          <div className="text-[11px] text-amber-700 truncate max-w-xs">
                            Missing: {missingCourses.join(', ')}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        {item.isFull ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Full
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700">
                            <AlertTriangle className="w-3.5 h-3.5" /> Incomplete
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        {item.isPublished ? (
                          <span className="text-emerald-700">
                            Published ({item.publishedRecord?.published_at})
                          </span>
                        ) : (
                          <span className="text-slate-500">Unpublished</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right no-print">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewStatus(item)}
                            title="Preview Result Sheet"
                            aria-label="Preview Result Sheet"
                            className="p-2 bg-sky-50 text-[#0284c7] hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTerm(item.term);
                              setSelectedClassId(item.classId);
                              setActiveTab('consolidated');
                            }}
                            title="Open Consolidated Result Form"
                            aria-label="Open Consolidated Result Form"
                            className="p-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                          </button>
                          {canPublish && (
                            <button
                              type="button"
                              onClick={() => publishClassTerm(item)}
                              title={
                                item.isPublished
                                  ? 'Unpublish Results'
                                  : item.isFull
                                  ? 'Publish Full Results'
                                  : 'Results Incomplete — Click for Details'
                              }
                              aria-label={item.isPublished ? 'Unpublish Results' : 'Publish Full Results'}
                              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                item.isPublished
                                  ? 'bg-slate-800 text-white hover:bg-slate-900'
                                  : item.isFull
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                              }`}
                            >
                              {item.isPublished ? <RotateCcw className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Printable Student Report Card Modal */}
      {printingStudent && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-6 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black">{dbData?.branding?.schoolName || 'School Management System'}</h3>
                <p className="text-xs text-sky-100">Official Examination Report Card · {term} · {evaluation.classLabel}</p>
              </div>
              <div className="flex items-center gap-1.5 no-print">
                <button
                  type="button"
                  onClick={() => triggerPrint()}
                  title="Print Report Card"
                  aria-label="Print Report Card"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadReportCard(printingStudent)}
                  title="Download Report Card"
                  aria-label="Download Report Card"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPrintingStudent(null)}
                  title="Close"
                  aria-label="Close"
                  className="p-1.5 text-sky-100 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div><span className="text-slate-400 block">Student</span><strong className="text-slate-900">{printingStudent.name}</strong></div>
                <div><span className="text-slate-400 block">Admission No.</span><strong className="font-mono text-[#0284c7]">{printingStudent.admissionNo}</strong></div>
                <div><span className="text-slate-400 block">Class</span><strong className="text-slate-900">{evaluation.classLabel}</strong></div>
                <div><span className="text-slate-400 block">Overall Result</span><strong className="text-emerald-700">Grade {printingStudent.grade} ({printingStudent.average}%)</strong></div>
              </div>

              <table className="w-full text-left border-collapse tabular-nums">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px] font-bold uppercase">
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3">Grade</th>
                    <th className="py-2.5 px-3">Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {evaluation.subjectBreakdown.map((sb) => {
                    const sc = printingStudent.scoresBySubject[sb.subjectId];
                    return (
                      <tr key={sb.subjectId}>
                        <td className="py-2.5 px-3 font-bold">{sb.subjectName}</td>
                        <td className="py-2.5 px-3">{sc !== null ? `${sc} / 100` : 'Pending'}</td>
                        <td className="py-2.5 px-3 font-bold text-[#0284c7]">
                          {sc !== null ? computeLetterGrade(sc) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500">
                          {printingStudent.remarksBySubject[sb.subjectId] || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Quick Preview Modal for Consolidated Result Sheet in Publication Center */}
      {previewStatus && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="bg-[#0284c7] p-5 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-bold">
                  {previewStatus.classLabel} — {previewStatus.term} Result Form
                </h3>
                <p className="text-xs text-sky-100">
                  {previewStatus.enteredCells} / {previewStatus.totalRequiredCells} course marks submitted ({previewStatus.completionPct}%)
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                {canPublish && !previewStatus.isPublished && (
                  <button
                    type="button"
                    onClick={async () => {
                      const target = previewStatus;
                      setPreviewStatus(null);
                      await publishClassTerm(target);
                    }}
                    title="Publish Full Results"
                    aria-label="Publish Full Results"
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => triggerPrint()}
                  title="Print Sheet"
                  aria-label="Print Sheet"
                  className="p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewStatus(null)}
                  title="Close"
                  aria-label="Close"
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
                    <th className="py-3 px-3">#</th>
                    <th className="py-3 px-3">Student</th>
                    {previewStatus.subjectBreakdown.map((sb) => (
                      <th key={sb.subjectId} className="py-3 px-3 text-center">{sb.subjectCode}</th>
                    ))}
                    <th className="py-3 px-3 text-right">Total</th>
                    <th className="py-3 px-3 text-right">Avg</th>
                    <th className="py-3 px-3 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                  {previewStatus.consolidatedRows.map((row, idx) => (
                    <tr key={row.studentId}>
                      <td className="py-3 px-3 text-slate-400 font-bold">{idx + 1}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{row.name}</td>
                      {previewStatus.subjectBreakdown.map((sb) => (
                        <td key={sb.subjectId} className="py-3 px-3 text-center font-semibold text-[#0284c7]">
                          {row.scoresBySubject[sb.subjectId] ?? '—'}
                        </td>
                      ))}
                      <td className="py-3 px-3 text-right font-black text-slate-900">
                        {row.total} / {row.maxTotal}
                      </td>
                      <td className="py-3 px-3 text-right font-bold">{row.average}%</td>
                      <td className="py-3 px-3 text-center font-black text-emerald-700">{row.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
