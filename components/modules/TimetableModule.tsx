'use client';
import React, { useState } from 'react';
import { Clock, Plus, X, Printer, Download, Trash2 } from 'lucide-react';
import type { ClassRoom, ClassSubject, Profile, Subject, TimetableLesson } from '@/lib/db';
import { downloadCsv, triggerPrint } from '@/lib/exportUtils';
import { confirmAction, showToast } from '@/lib/alerts';

interface TimetableModuleProps {
  dbData: any;
  onUpdateDb: (newData: any) => void;
  currentUserRole: string;
}

const DAYS = [
  { num: 1, name: 'Monday' },
  { num: 2, name: 'Tuesday' },
  { num: 3, name: 'Wednesday' },
  { num: 4, name: 'Thursday' },
  { num: 5, name: 'Friday' },
];

export default function TimetableModule({ dbData, onUpdateDb, currentUserRole }: TimetableModuleProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [classSubjectId, setClassSubjectId] = useState<number>(1);
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:00');
  const [room, setRoom] = useState('Room 10A');

  const classes: ClassRoom[] = dbData?.classes || [];
  const subjects: Subject[] = dbData?.subjects || [];
  const classSubjects: ClassSubject[] = dbData?.class_subjects || [];
  const profiles: Profile[] = dbData?.profiles || [];
  const lessons: TimetableLesson[] = dbData?.timetable_lessons || [];

  const canManage = ['admin', 'headteacher', 'deputy_headteacher'].includes(currentUserRole);

  const resolveLesson = (lesson: TimetableLesson) => {
    const cs = classSubjects.find((item) => item.id === lesson.class_subject_id);
    const cls = classes.find((c) => c.id === cs?.class_id);
    const subj = subjects.find((s) => s.id === cs?.subject_id);
    const teacher = profiles.find((p) => p.id === cs?.teacher_id);
    return {
      ...lesson,
      classId: cls?.id,
      classLabel: cls ? `Grade ${cls.grade} - ${cls.stream_name}` : 'Class',
      subjectName: subj?.subject_name || 'Subject',
      teacherName: teacher?.full_name || 'Staff',
    };
  };

  const resolvedLessons = lessons
    .map(resolveLesson)
    .filter((l) => selectedClassId === 'all' || l.classId === Number(selectedClassId));

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    const created: TimetableLesson = {
      id: Date.now(),
      class_subject_id: Number(classSubjectId),
      day_of_week: Number(dayOfWeek),
      start_time: startTime,
      end_time: endTime,
      room: room.trim() || 'Room 10A',
    };
    onUpdateDb({ ...dbData, timetable_lessons: [...lessons, created] });
    showToast('Timetable lesson scheduled');
    setIsModalOpen(false);
  };

  const handleDeleteLesson = async (id: number) => {
    const ok = await confirmAction({
      title: 'Remove Lesson?',
      text: 'Remove this scheduled period from the timetable?',
      confirmText: 'Remove Lesson',
    });
    if (!ok) return;
    onUpdateDb({
      ...dbData,
      timetable_lessons: lessons.filter((l) => l.id !== id),
    });
    showToast('Lesson removed', 'info');
  };

  const handleExportTimetable = () => {
    downloadCsv(
      'school-timetable.csv',
      ['Day', 'Start Time', 'End Time', 'Class', 'Subject', 'Teacher', 'Room'],
      resolvedLessons.map((l) => [
        DAYS.find((d) => d.num === l.day_of_week)?.name || `Day ${l.day_of_week}`,
        l.start_time,
        l.end_time,
        l.classLabel,
        l.subjectName,
        l.teacherName,
        l.room,
      ])
    );
    showToast('Timetable CSV downloaded');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print-card">
        <div>
          <h1 className="text-2xl font-black text-slate-900">School Timetable</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Weekly lesson schedule across classes, subjects, and rooms.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap no-print">
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="all">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>Grade {c.grade} - {c.stream_name}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportTimetable}
            title="Export Timetable CSV"
            aria-label="Export Timetable CSV"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => triggerPrint()}
            title="Print Timetable"
            aria-label="Print Timetable"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>

          {canManage && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              title="Add Lesson"
              aria-label="Add Lesson"
              className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold p-2.5 rounded-xl flex items-center justify-center shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {DAYS.map((day) => {
          const dayLessons = resolvedLessons
            .filter((l) => l.day_of_week === day.num)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));

          return (
            <div key={day.num} className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col print-card">
              <div className="bg-[#0284c7] text-white px-4 py-3 text-xs font-bold uppercase tracking-wider">
                {day.name}
              </div>
              <div className="p-3 space-y-2.5 flex-1">
                {dayLessons.map((lesson) => (
                  <div key={lesson.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 relative group">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0284c7] tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{lesson.start_time} - {lesson.end_time}</span>
                      </div>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(lesson.id)}
                          title="Remove Lesson"
                          aria-label="Remove Lesson"
                          className="p-1 text-rose-500 hover:bg-rose-100 rounded-md transition-colors cursor-pointer no-print"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <div className="text-xs font-bold text-slate-900">{lesson.subjectName}</div>
                    <div className="text-[11px] text-slate-600">{lesson.classLabel}</div>
                    <div className="text-[10px] text-slate-400 font-medium">
                      {lesson.teacherName} · {lesson.room}
                    </div>
                  </div>
                ))}
                {dayLessons.length === 0 && (
                  <div className="text-center py-6 text-[11px] text-slate-400">No lessons scheduled</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0284c7] p-5 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Schedule Timetable Lesson</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} title="Close" aria-label="Close" className="text-sky-100 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddLesson} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Class &amp; Subject</label>
                <select
                  value={classSubjectId}
                  onChange={(e) => setClassSubjectId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {classSubjects.map((cs) => {
                    const cls = classes.find((c) => c.id === cs.class_id);
                    const subj = subjects.find((s) => s.id === cs.subject_id);
                    return (
                      <option key={cs.id} value={cs.id}>
                        Grade {cls?.grade} {cls?.stream_name} — {subj?.subject_name}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Day of Week</label>
                <select
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {DAYS.map((d) => (
                    <option key={d.num} value={d.num}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                  <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                  <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Room</label>
                <input type="text" value={room} onChange={(e) => setRoom(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-[#0284c7] text-white rounded-xl text-xs font-bold cursor-pointer">
                  Save Lesson
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
