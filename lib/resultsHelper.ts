import type { ClassRoom, ClassSubject, CourseResultEntry, Enrollment, Profile, PublishedResultRecord, Student, Subject } from './db';

export interface ClassSubjectSummary {
  classSubjectId: number;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  teacherId?: string;
  teacherName: string;
  enteredCount: number;
  expectedCount: number;
  isComplete: boolean;
}

export interface ConsolidatedStudentRow {
  studentId: number;
  name: string;
  admissionNo: string;
  scoresBySubject: Record<number, number | null>;
  remarksBySubject: Record<number, string>;
  total: number;
  maxTotal: number;
  average: number;
  grade: string;
  enteredSubjectsCount: number;
  totalSubjectsCount: number;
  isComplete: boolean;
}

export interface ClassTermResultStatus {
  term: string;
  classId: number;
  classLabel: string;
  studentsCount: number;
  subjectsCount: number;
  enteredCells: number;
  totalRequiredCells: number;
  completionPct: number;
  isFull: boolean;
  isPublished: boolean;
  publishedRecord?: PublishedResultRecord;
  subjectBreakdown: ClassSubjectSummary[];
  consolidatedRows: ConsolidatedStudentRow[];
}

export function computeLetterGrade(avg: number): string {
  if (avg >= 80) return 'A';
  if (avg >= 70) return 'B';
  if (avg >= 60) return 'C';
  if (avg >= 50) return 'D';
  return 'F';
}

export function evaluateClassTermResults(dbData: any, term: string, classId: number): ClassTermResultStatus {
  const classes: ClassRoom[] = dbData?.classes || [];
  const subjects: Subject[] = dbData?.subjects || [];
  const classSubjects: ClassSubject[] = dbData?.class_subjects || [];
  const profiles: Profile[] = dbData?.profiles || [];
  const students: Student[] = dbData?.students || [];
  const enrollments: Enrollment[] = dbData?.enrollments || [];
  const courseResults: CourseResultEntry[] = dbData?.course_results || [];
  const publishedResults: PublishedResultRecord[] = dbData?.published_results || [];

  const cls = classes.find((c) => c.id === classId);
  const classLabel = cls ? `Grade ${cls.grade} - ${cls.stream_name}` : `Class #${classId}`;

  const enrolledStudentIds = enrollments
    .filter((e) => e.class_id === classId && e.status === 'enrolled')
    .map((e) => e.student_id);

  const classStudents = students.filter((s) => enrolledStudentIds.includes(s.id));
  const assignedClassSubjects = classSubjects.filter((cs) => cs.class_id === classId);

  const subjectBreakdown: ClassSubjectSummary[] = assignedClassSubjects.map((cs) => {
    const subj = subjects.find((s) => s.id === cs.subject_id);
    const teacher = profiles.find((p) => p.id === cs.teacher_id);
    const enteredCount = classStudents.filter((stu) =>
      courseResults.some(
        (cr) =>
          cr.term === term &&
          cr.class_id === classId &&
          cr.subject_id === cs.subject_id &&
          cr.student_id === stu.id &&
          typeof cr.score === 'number'
      )
    ).length;

    return {
      classSubjectId: cs.id,
      subjectId: cs.subject_id,
      subjectName: subj?.subject_name || 'Subject',
      subjectCode: subj?.subject_code || 'SUB',
      teacherId: cs.teacher_id,
      teacherName: teacher?.full_name || 'Unassigned',
      enteredCount,
      expectedCount: classStudents.length,
      isComplete: classStudents.length > 0 && enteredCount === classStudents.length,
    };
  });

  const consolidatedRows: ConsolidatedStudentRow[] = classStudents.map((stu) => {
    const scoresBySubject: Record<number, number | null> = {};
    const remarksBySubject: Record<number, string> = {};
    let total = 0;
    let enteredSubjectsCount = 0;

    subjectBreakdown.forEach((sb) => {
      const entry = courseResults.find(
        (cr) =>
          cr.term === term &&
          cr.class_id === classId &&
          cr.subject_id === sb.subjectId &&
          cr.student_id === stu.id
      );
      if (entry && typeof entry.score === 'number') {
        scoresBySubject[sb.subjectId] = entry.score;
        remarksBySubject[sb.subjectId] = entry.remarks || '';
        total += entry.score;
        enteredSubjectsCount += 1;
      } else {
        scoresBySubject[sb.subjectId] = null;
        remarksBySubject[sb.subjectId] = '';
      }
    });

    const totalSubjectsCount = subjectBreakdown.length;
    const maxTotal = totalSubjectsCount * 100;
    const average = enteredSubjectsCount > 0 ? Math.round(total / enteredSubjectsCount) : 0;

    return {
      studentId: stu.id,
      name: `${stu.first_name} ${stu.last_name}`,
      admissionNo: stu.admission_number,
      scoresBySubject,
      remarksBySubject,
      total,
      maxTotal,
      average,
      grade: enteredSubjectsCount > 0 ? computeLetterGrade(average) : '—',
      enteredSubjectsCount,
      totalSubjectsCount,
      isComplete: totalSubjectsCount > 0 && enteredSubjectsCount === totalSubjectsCount,
    };
  });

  const totalRequiredCells = classStudents.length * subjectBreakdown.length;
  const enteredCells = subjectBreakdown.reduce((sum, sb) => sum + sb.enteredCount, 0);
  const completionPct = totalRequiredCells > 0 ? Math.round((enteredCells / totalRequiredCells) * 100) : 0;
  const isFull = totalRequiredCells > 0 && enteredCells === totalRequiredCells;
  const publishedRecord = publishedResults.find((pr) => pr.term === term && pr.class_id === classId);

  return {
    term,
    classId,
    classLabel,
    studentsCount: classStudents.length,
    subjectsCount: subjectBreakdown.length,
    enteredCells,
    totalRequiredCells,
    completionPct,
    isFull,
    isPublished: Boolean(publishedRecord),
    publishedRecord,
    subjectBreakdown,
    consolidatedRows,
  };
}
