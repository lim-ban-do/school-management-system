'use client';
import React, { useState } from 'react';
import { BookOpen, Plus, Users, Layers, X, Search, Link2, Trash2, Printer, Download } from 'lucide-react';
import type { ClassRoom, Subject, ClassSubject, Profile, Enrollment } from '@/lib/db';
import { downloadCsv, triggerPrint } from '@/lib/exportUtils';
import { confirmAction, showError, showToast } from '@/lib/alerts';

interface ClassesSubjectsModuleProps {
  dbData: any;
  onUpdateDb: (newData: any) => void;
  currentUserRole: string;
}

export default function ClassesSubjectsModule({
  dbData,
  onUpdateDb,
  currentUserRole,
}: ClassesSubjectsModuleProps) {
  const [activeTab, setActiveTab] = useState<'classes' | 'subjects' | 'allocations'>('classes');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');

  // Modals
  const [isAddClassOpen, setIsAddClassOpen] = useState(false);
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  // Form states
  const [newGrade, setNewGrade] = useState<number>(8);
  const [newStream, setNewStream] = useState('Science');
  const [newClassTeacherId, setNewClassTeacherId] = useState('p-teacher1');

  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCode, setNewSubjectCode] = useState('');

  const [allocClassId, setAllocClassId] = useState<number>(1);
  const [allocSubjectId, setAllocSubjectId] = useState<number>(1);
  const [allocTeacherId, setAllocTeacherId] = useState<string>('p-teacher1');

  const classes: ClassRoom[] = dbData?.classes || [];
  const subjects: Subject[] = dbData?.subjects || [];
  const classSubjects: ClassSubject[] = dbData?.class_subjects || [];
  const profiles: Profile[] = dbData?.profiles || [];
  const enrollments: Enrollment[] = dbData?.enrollments || [];

  const teachers = profiles.filter((p) =>
    ['teacher', 'class_teacher', 'headteacher', 'deputy_headteacher'].includes(p.role)
  );

  const canManage = ['admin', 'headteacher', 'deputy_headteacher'].includes(currentUserRole);

  const getTeacherName = (teacherId?: string) => {
    if (!teacherId) return 'Unassigned';
    const found = profiles.find((p) => p.id === teacherId);
    return found ? found.full_name : 'Unassigned';
  };

  const getClassLabel = (classId: number) => {
    const cls = classes.find((c) => c.id === classId);
    return cls ? `Grade ${cls.grade} - ${cls.stream_name}` : 'Unknown Class';
  };

  const getSubjectInfo = (subjectId: number) => {
    return subjects.find((s) => s.id === subjectId);
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStream.trim()) return;
    const exists = classes.some(
      (c) => c.grade === Number(newGrade) && c.stream_name.toLowerCase() === newStream.trim().toLowerCase()
    );
    if (exists) {
      showError('Duplicate Class', `Grade ${newGrade} - ${newStream.trim()} already exists.`);
      return;
    }

    const created: ClassRoom = {
      id: Date.now(),
      grade: Number(newGrade),
      stream_name: newStream.trim(),
      class_teacher_id: newClassTeacherId || undefined,
    };
    onUpdateDb({ ...dbData, classes: [...classes, created] });
    showToast(`Added Grade ${created.grade} - ${created.stream_name}`);
    setIsAddClassOpen(false);
    setNewStream('');
  };

  const handleDeleteClass = async (id: number) => {
    const cls = classes.find((c) => c.id === id);
    const ok = await confirmAction({
      title: 'Delete Class?',
      text: `Remove ${cls ? `Grade ${cls.grade} - ${cls.stream_name}` : 'this class'} and its subject allocations?`,
      confirmText: 'Delete Class',
    });
    if (!ok) return;
    onUpdateDb({
      ...dbData,
      classes: classes.filter((c) => c.id !== id),
      class_subjects: classSubjects.filter((cs) => cs.class_id !== id),
    });
    showToast('Class removed', 'info');
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim() || !newSubjectCode.trim()) return;
    const created: Subject = {
      id: Date.now(),
      subject_name: newSubjectName.trim(),
      subject_code: newSubjectCode.trim().toUpperCase(),
    };
    onUpdateDb({ ...dbData, subjects: [...subjects, created] });
    showToast(`Added subject ${created.subject_name}`);
    setIsAddSubjectOpen(false);
    setNewSubjectName('');
    setNewSubjectCode('');
  };

  const handleDeleteSubject = async (id: number) => {
    const subj = subjects.find((s) => s.id === id);
    const ok = await confirmAction({
      title: 'Delete Subject?',
      text: `Remove ${subj?.subject_name || 'this subject'} from school subjects?`,
      confirmText: 'Delete Subject',
    });
    if (!ok) return;
    onUpdateDb({
      ...dbData,
      subjects: subjects.filter((s) => s.id !== id),
      class_subjects: classSubjects.filter((cs) => cs.subject_id !== id),
    });
    showToast('Subject removed', 'info');
  };

  const handleAssignSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const exists = classSubjects.some(
      (cs) => cs.class_id === Number(allocClassId) && cs.subject_id === Number(allocSubjectId)
    );
    if (exists) {
      const updated = classSubjects.map((cs) =>
        cs.class_id === Number(allocClassId) && cs.subject_id === Number(allocSubjectId)
          ? { ...cs, teacher_id: allocTeacherId }
          : cs
      );
      onUpdateDb({ ...dbData, class_subjects: updated });
      showToast('Subject teacher assignment updated');
    } else {
      const created: ClassSubject = {
        id: Date.now(),
        class_id: Number(allocClassId),
        subject_id: Number(allocSubjectId),
        teacher_id: allocTeacherId || undefined,
      };
      onUpdateDb({ ...dbData, class_subjects: [...classSubjects, created] });
      showToast('Subject assigned to class');
    }
    setIsAssignOpen(false);
  };

  const handleDeleteAllocation = async (id: number) => {
    const ok = await confirmAction({
      title: 'Remove Subject Allocation?',
      text: 'This subject will be unlinked from the selected class.',
      confirmText: 'Remove',
    });
    if (!ok) return;
    onUpdateDb({
      ...dbData,
      class_subjects: classSubjects.filter((cs) => cs.id !== id),
    });
    showToast('Allocation removed', 'info');
  };

  const filteredClasses = classes.filter((c) =>
    `Grade ${c.grade} ${c.stream_name} ${getTeacherName(c.class_teacher_id)}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredSubjects = subjects.filter((s) =>
    `${s.subject_name} ${s.subject_code}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAllocations = classSubjects.filter((cs) => {
    const matchesClass = selectedClassFilter === 'all' || cs.class_id === Number(selectedClassFilter);
    const subj = getSubjectInfo(cs.subject_id);
    const matchesSearch = `${getClassLabel(cs.class_id)} ${subj?.subject_name || ''} ${subj?.subject_code || ''} ${getTeacherName(cs.teacher_id)}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const handleExportCurrentTab = () => {
    if (activeTab === 'classes') {
      downloadCsv(
        'school-classes.csv',
        ['#', 'Grade', 'Stream', 'Class Teacher', 'Assigned Subjects', 'Enrolled Pupils'],
        filteredClasses.map((cls, idx) => [
          idx + 1,
          `Grade ${cls.grade}`,
          cls.stream_name,
          getTeacherName(cls.class_teacher_id),
          classSubjects.filter((cs) => cs.class_id === cls.id).length,
          enrollments.filter((en) => en.class_id === cls.id).length,
        ])
      );
    } else if (activeTab === 'subjects') {
      downloadCsv(
        'school-subjects.csv',
        ['#', 'Subject Code', 'Subject Name', 'Classes Teaching'],
        filteredSubjects.map((subj, idx) => [
          idx + 1,
          subj.subject_code,
          subj.subject_name,
          classSubjects.filter((cs) => cs.subject_id === subj.id).length,
        ])
      );
    } else {
      downloadCsv(
        'class-subject-allocations.csv',
        ['#', 'Class & Stream', 'Subject Code', 'Subject Name', 'Subject Teacher'],
        filteredAllocations.map((cs, idx) => {
          const subj = getSubjectInfo(cs.subject_id);
          return [
            idx + 1,
            getClassLabel(cs.class_id),
            subj?.subject_code || '',
            subj?.subject_name || '',
            getTeacherName(cs.teacher_id),
          ];
        })
      );
    }
    showToast('CSV exported');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Classes &amp; Subjects</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage school grades, streams, curriculum subjects, and class teacher allocations.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap no-print">
          <button
            type="button"
            onClick={handleExportCurrentTab}
            title="Export Current View CSV"
            aria-label="Export Current View CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Classes & Subjects"
            aria-label="Print Classes & Subjects"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>

          {canManage && (
            <>
              <button
                type="button"
                onClick={() => setIsAddClassOpen(true)}
                title="Add Class"
                aria-label="Add Class"
                className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <Layers className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsAddSubjectOpen(true)}
                title="Add Subject"
                aria-label="Add Subject"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <BookOpen className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsAssignOpen(true)}
                title="Assign Subject to Class"
                aria-label="Assign Subject to Class"
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold p-2.5 rounded-xl flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                <Link2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Compact Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 flex items-center justify-between print-card">
          <div>
            <div className="text-xs font-bold text-slate-500">Total Classes &amp; Streams</div>
            <div className="text-2xl font-black text-slate-900 tabular-nums mt-0.5">{classes.length}</div>
          </div>
          <div className="bg-sky-50 text-[#0284c7] p-2.5 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 flex items-center justify-between print-card">
          <div>
            <div className="text-xs font-bold text-slate-500">School Subjects Offered</div>
            <div className="text-2xl font-black text-slate-900 tabular-nums mt-0.5">{subjects.length}</div>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200 flex items-center justify-between print-card">
          <div>
            <div className="text-xs font-bold text-slate-500">Class Subject Allocations</div>
            <div className="text-2xl font-black text-slate-900 tabular-nums mt-0.5">{classSubjects.length}</div>
          </div>
          <div className="bg-amber-50 text-amber-600 p-2.5 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs + Search Bar */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden print-card">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setActiveTab('classes')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'classes' ? 'bg-white text-[#0284c7] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Classes ({classes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('subjects')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'subjects' ? 'bg-white text-[#0284c7] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Subjects ({subjects.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('allocations')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'allocations' ? 'bg-white text-[#0284c7] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Class Subjects ({classSubjects.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'allocations' && (
              <select
                value={selectedClassFilter}
                onChange={(e) => setSelectedClassFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
              >
                <option value="all">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    Grade {c.grade} - {c.stream_name}
                  </option>
                ))}
              </select>
            )}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter classes or subjects..."
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
              />
            </div>
          </div>
        </div>

        {/* Tab 1: Classes & Streams */}
        {activeTab === 'classes' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4">Stream</th>
                  <th className="py-3 px-4">Class Teacher</th>
                  <th className="py-3 px-4">Assigned Subjects</th>
                  <th className="py-3 px-4">Enrolled Students</th>
                  {canManage && <th className="py-3 px-4 text-right no-print">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                {filteredClasses.map((cls, idx) => {
                  const subjCount = classSubjects.filter((cs) => cs.class_id === cls.id).length;
                  const stuCount = enrollments.filter((en) => en.class_id === cls.id).length;
                  return (
                    <tr key={cls.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">Grade {cls.grade}</td>
                      <td className="py-3.5 px-4 text-[#0284c7] font-bold">{cls.stream_name}</td>
                      <td className="py-3.5 px-4">{getTeacherName(cls.class_teacher_id)}</td>
                      <td className="py-3.5 px-4 font-semibold">{subjCount} subjects</td>
                      <td className="py-3.5 px-4 font-semibold">{stuCount} pupils</td>
                      {canManage && (
                        <td className="py-3.5 px-4 text-right no-print">
                          <button
                            type="button"
                            onClick={() => handleDeleteClass(cls.id)}
                            title="Delete Class"
                            aria-label="Delete Class"
                            className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {filteredClasses.length === 0 && (
                  <tr>
                    <td colSpan={canManage ? 7 : 6} className="py-8 text-center text-slate-400 text-xs">
                      No classes match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: School Subjects */}
        {activeTab === 'subjects' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Subject Code</th>
                  <th className="py-3 px-4">Subject Name</th>
                  <th className="py-3 px-4">Classes Teaching</th>
                  {canManage && <th className="py-3 px-4 text-right no-print">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                {filteredSubjects.map((subj, idx) => {
                  const assignedClasses = classSubjects.filter((cs) => cs.subject_id === subj.id).length;
                  return (
                    <tr key={subj.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#0284c7]">{subj.subject_code}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{subj.subject_name}</td>
                      <td className="py-3.5 px-4">{assignedClasses} classes</td>
                      {canManage && (
                        <td className="py-3.5 px-4 text-right no-print">
                          <button
                            type="button"
                            onClick={() => handleDeleteSubject(subj.id)}
                            title="Delete Subject"
                            aria-label="Delete Subject"
                            className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {filteredSubjects.length === 0 && (
                  <tr>
                    <td colSpan={canManage ? 5 : 4} className="py-8 text-center text-slate-400 text-xs">
                      No subjects match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Class Subject Allocations */}
        {activeTab === 'allocations' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Class &amp; Stream</th>
                  <th className="py-3 px-4">Subject Code</th>
                  <th className="py-3 px-4">Subject Name</th>
                  <th className="py-3 px-4">Subject Teacher</th>
                  {canManage && <th className="py-3 px-4 text-right no-print">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700 tabular-nums">
                {filteredAllocations.map((cs, idx) => {
                  const subj = getSubjectInfo(cs.subject_id);
                  return (
                    <tr key={cs.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{getClassLabel(cs.class_id)}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#0284c7]">{subj?.subject_code || '—'}</td>
                      <td className="py-3.5 px-4 font-semibold">{subj?.subject_name || 'Unknown'}</td>
                      <td className="py-3.5 px-4">{getTeacherName(cs.teacher_id)}</td>
                      {canManage && (
                        <td className="py-3.5 px-4 text-right no-print">
                          <button
                            type="button"
                            onClick={() => handleDeleteAllocation(cs.id)}
                            title="Remove Subject Allocation"
                            aria-label="Remove Subject Allocation"
                            className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {filteredAllocations.length === 0 && (
                  <tr>
                    <td colSpan={canManage ? 6 : 5} className="py-8 text-center text-slate-400 text-xs">
                      No subject allocations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Class Modal */}
      {isAddClassOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-5 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Add Class &amp; Stream</h3>
              <button type="button" onClick={() => setIsAddClassOpen(false)} title="Close" aria-label="Close" className="text-sky-100 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddClass} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Grade (8 - 12)</label>
                <select
                  value={newGrade}
                  onChange={(e) => setNewGrade(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {[8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={g}>Grade {g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Stream Name</label>
                <input
                  type="text"
                  required
                  value={newStream}
                  onChange={(e) => setNewStream(e.target.value)}
                  placeholder="e.g. Science, Arts, Commerce, North"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Class Teacher</label>
                <select
                  value={newClassTeacherId}
                  onChange={(e) => setNewClassTeacherId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.full_name}</option>
                  ))}
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddClassOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-[#0284c7] text-white rounded-xl text-xs font-bold cursor-pointer">
                  Save Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {isAddSubjectOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-emerald-600 p-5 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Add School Subject</h3>
              <button type="button" onClick={() => setIsAddSubjectOpen(false)} title="Close" aria-label="Close" className="text-emerald-100 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  placeholder="e.g. Computer Studies"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject Code</label>
                <input
                  type="text"
                  required
                  value={newSubjectCode}
                  onChange={(e) => setNewSubjectCode(e.target.value)}
                  placeholder="e.g. CSC101"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium uppercase"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddSubjectOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer">
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Subject to Class Modal */}
      {isAssignOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Assign Subject to Class</h3>
              <button type="button" onClick={() => setIsAssignOpen(false)} title="Close" aria-label="Close" className="text-slate-300 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAssignSubject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Class</label>
                <select
                  value={allocClassId}
                  onChange={(e) => setAllocClassId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>Grade {c.grade} - {c.stream_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                <select
                  value={allocSubjectId}
                  onChange={(e) => setAllocSubjectId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.subject_name} ({s.subject_code})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Teacher</label>
                <select
                  value={allocTeacherId}
                  onChange={(e) => setAllocTeacherId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.full_name}</option>
                  ))}
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsAssignOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer">
                  Save Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
