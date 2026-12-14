export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: 'admin' | 'headteacher' | 'deputy_headteacher' | 'registrar' | 'bursar' | 'teacher' | 'class_teacher' | 'librarian' | 'student' | 'parent';
  created_at: string;
}

export interface AcademicYear {
  id: number;
  year_name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export interface Term {
  id: number;
  academic_year_id: number;
  term_number: number;
  term_name: string;
  start_date: string;
  end_date: string;
}

export interface ClassRoom {
  id: number;
  grade: number;
  stream_name: string;
  class_teacher_id?: string;
}

export interface Subject {
  id: number;
  subject_name: string;
  subject_code: string;
}

export interface ClassSubject {
  id: number;
  class_id: number;
  subject_id: number;
  teacher_id?: string;
}

export interface Staff {
  id: number;
  profile_id: string;
  employee_number: string;
  job_title: string;
  department: string;
  employment_date: string;
  status: 'active' | 'inactive';
  full_name?: string;
  email?: string;
  phone?: string;
  role?: string;
}

export interface Student {
  id: number;
  profile_id?: string;
  admission_number: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  sex: 'Male' | 'Female';
  date_of_birth: string;
  address: string;
  enrollment_date: string;
  status: 'active' | 'transferred' | 'graduated' | 'withdrawn';
  grade?: string;
  stream?: string;
}

export interface Guardian {
  id: number;
  profile_id?: string;
  full_name: string;
  phone: string;
  email: string;
  address: string;
  occupation: string;
}

export interface Enrollment {
  id: number;
  student_id: number;
  academic_year_id: number;
  class_id: number;
  enrollment_date: string;
  status: 'enrolled' | 'completed' | 'transferred';
}

export interface AttendanceRecord {
  id: number;
  enrollment_id: number;
  attendance_date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
  student_name?: string;
  grade_stream?: string;
}

export interface Assessment {
  id: number;
  class_subject_id: number;
  term_id: number;
  assessment_name: string;
  assessment_type: 'test' | 'assignment' | 'mid_term' | 'end_of_term' | 'exam';
  maximum_score: number;
  assessment_date: string;
}

export interface AssessmentResult {
  id: number;
  assessment_id: number;
  enrollment_id: number;
  score: number;
  remarks?: string;
  student_name?: string;
  subject_name?: string;
}

export interface FeeType {
  id: number;
  fee_name: string;
  description: string;
}

export interface Invoice {
  id: number;
  enrollment_id: number;
  term_id: number;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'cancelled';
  student_name?: string;
  total_amount?: number;
  paid_amount?: number;
}

export interface Payment {
  id: number;
  invoice_id: number;
  amount: number;
  payment_method: 'cash' | 'bank_transfer' | 'mobile_money' | 'card' | 'other';
  transaction_reference: string;
  payment_date: string;
  notes?: string;
}

export interface TimetableLesson {
  id: number;
  class_subject_id: number;
  day_of_week: number; // 1 to 6 (Mon-Sat)
  start_time: string;
  end_time: string;
  room: string;
  subject_name?: string;
  class_name?: string;
  teacher_name?: string;
}

export interface Announcement {
  id: number;
  title: string;
  message: string;
  audience: 'all' | 'students' | 'parents' | 'teachers' | 'staff';
  published_by: string;
  published_at: string;
}

// Initial Mock Seed Data
const STORAGE_KEY = 'digitalminds_school_db_v1';

const defaultData = {
  profiles: [
    { id: 'p-admin', full_name: 'Administrator', email: 'admin@digitalminds.edu.zm', phone: '+260 971000001', role: 'admin', created_at: '2026-01-01' },
    { id: 'p-teacher1', full_name: 'Mr. Chisala', email: 'chisala@digitalminds.edu.zm', phone: '+260 972000002', role: 'teacher', created_at: '2026-01-02' },
    { id: 'p-teacher2', full_name: 'Mrs. Mwale', email: 'mwale@digitalminds.edu.zm', phone: '+260 973000003', role: 'teacher', created_at: '2026-01-02' },
    { id: 'p-bursar', full_name: 'Mr. Mulenga', email: 'mulenga@digitalminds.edu.zm', phone: '+260 974000004', role: 'bursar', created_at: '2026-01-03' },
    { id: 'p-student1', full_name: 'John Banda', email: 'john.banda@student.digitalminds.edu.zm', phone: '+260 975000005', role: 'student', created_at: '2026-01-10' },
    { id: 'p-student2', full_name: 'Mary Phiri', email: 'mary.phiri@student.digitalminds.edu.zm', phone: '+260 976000006', role: 'student', created_at: '2026-01-10' },
    { id: 'p-parent1', full_name: 'Banda Senior', email: 'banda.sr@gmail.com', phone: '+260 977000007', role: 'parent', created_at: '2026-01-10' },
  ] as Profile[],

  academic_years: [
    { id: 1, year_name: '2026 Academic Year', start_date: '2026-01-12', end_date: '2026-12-04', is_current: true },
    { id: 2, year_name: '2027 Academic Year', start_date: '2027-01-11', end_date: '2027-12-03', is_current: false },
  ] as AcademicYear[],

  terms: [
    { id: 1, academic_year_id: 1, term_number: 1, term_name: 'Term 1', start_date: '2026-01-12', end_date: '2026-04-16' },
    { id: 2, academic_year_id: 1, term_number: 2, term_name: 'Term 2', start_date: '2026-05-11', end_date: '2026-08-13' },
    { id: 3, academic_year_id: 1, term_number: 3, term_name: 'Term 3', start_date: '2026-09-07', end_date: '2026-12-04' },
  ] as Term[],

  classes: [
    { id: 1, grade: 10, stream_name: 'Science', class_teacher_id: 'p-teacher1' },
    { id: 2, grade: 10, stream_name: 'Arts', class_teacher_id: 'p-teacher2' },
    { id: 3, grade: 11, stream_name: 'Science', class_teacher_id: 'p-teacher1' },
    { id: 4, grade: 11, stream_name: 'Arts', class_teacher_id: 'p-teacher2' },
    { id: 5, grade: 12, stream_name: 'Science', class_teacher_id: 'p-teacher1' },
  ] as ClassRoom[],

  subjects: [
    { id: 1, subject_name: 'Mathematics', subject_code: 'MAT101' },
    { id: 2, subject_name: 'English Language', subject_code: 'ENG101' },
    { id: 3, subject_name: 'Physics', subject_code: 'PHY101' },
    { id: 4, subject_name: 'Chemistry', subject_code: 'CHEM101' },
    { id: 5, subject_name: 'Biology', subject_code: 'BIO101' },
    { id: 6, subject_name: 'History', subject_code: 'HIS101' },
    { id: 7, subject_name: 'Geography', subject_code: 'GEO101' },
    { id: 8, subject_name: 'Civic Education', subject_code: 'CIV101' },
    { id: 9, subject_name: 'Principles of Accounts', subject_code: 'ACC101' },
  ] as Subject[],

  class_subjects: [
    { id: 1, class_id: 1, subject_id: 1, teacher_id: 'p-teacher1' },
    { id: 2, class_id: 1, subject_id: 2, teacher_id: 'p-teacher2' },
    { id: 3, class_id: 1, subject_id: 3, teacher_id: 'p-teacher1' },
    { id: 4, class_id: 1, subject_id: 4, teacher_id: 'p-teacher1' },
    { id: 5, class_id: 2, subject_id: 1, teacher_id: 'p-teacher1' },
    { id: 6, class_id: 2, subject_id: 2, teacher_id: 'p-teacher2' },
    { id: 7, class_id: 2, subject_id: 6, teacher_id: 'p-teacher2' },
  ] as ClassSubject[],

  staff: [
    { id: 1, profile_id: 'p-teacher1', employee_number: 'EMP001', job_title: 'Senior Teacher', department: 'Mathematics & Science', employment_date: '2020-01-15', status: 'active' },
    { id: 2, profile_id: 'p-teacher2', employee_number: 'EMP002', job_title: 'Teacher', department: 'Languages & Humanities', employment_date: '2021-05-10', status: 'active' },
    { id: 3, profile_id: 'p-bursar', employee_number: 'EMP003', job_title: 'School Bursar', department: 'Finance & Accounts', employment_date: '2019-03-01', status: 'active' },
  ] as Staff[],

  students: [
    { id: 1, profile_id: 'p-student1', admission_number: 'ADM/2026/001', first_name: 'John', middle_name: 'Mulenga', last_name: 'Banda', sex: 'Male', date_of_birth: '2010-04-12', address: 'Plot 45, Independence Ave, Lusaka', enrollment_date: '2026-01-12', status: 'active' },
    { id: 2, profile_id: 'p-student2', admission_number: 'ADM/2026/002', first_name: 'Mary', middle_name: 'Chileshe', last_name: 'Phiri', sex: 'Female', date_of_birth: '2010-08-22', address: 'Cairo Road, Stand 12, Lusaka', enrollment_date: '2026-01-12', status: 'active' },
    { id: 3, admission_number: 'ADM/2026/003', first_name: 'Peter', middle_name: 'Kabwe', last_name: 'Zulu', sex: 'Male', date_of_birth: '2009-02-14', address: 'Great East Road, Lusaka', enrollment_date: '2026-01-12', status: 'active' },
    { id: 4, admission_number: 'ADM/2026/004', first_name: 'Grace', middle_name: 'Mutale', last_name: 'Chisenga', sex: 'Female', date_of_birth: '2010-11-05', address: 'Roma Township, Lusaka', enrollment_date: '2026-01-12', status: 'active' },
    { id: 5, admission_number: 'ADM/2026/005', first_name: 'Kelvin', middle_name: 'Kapwepwe', last_name: 'Mwansa', sex: 'Male', date_of_birth: '2010-01-30', address: 'Kenyatta Road, Lusaka', enrollment_date: '2026-01-12', status: 'active' },
  ] as Student[],

  guardians: [
    { id: 1, profile_id: 'p-parent1', full_name: 'Banda Senior', phone: '+260 977000007', email: 'banda.sr@gmail.com', address: 'Plot 45, Independence Ave, Lusaka', occupation: 'Civil Engineer' },
  ] as Guardian[],

  student_guardians: [
    { student_id: 1, guardian_id: 1, relationship: 'Father', is_primary: true },
  ],

  enrollments: [
    { id: 1, student_id: 1, academic_year_id: 1, class_id: 1, enrollment_date: '2026-01-12', status: 'enrolled' },
    { id: 2, student_id: 2, academic_year_id: 1, class_id: 1, enrollment_date: '2026-01-12', status: 'enrolled' },
    { id: 3, student_id: 3, academic_year_id: 1, class_id: 5, enrollment_date: '2026-01-12', status: 'enrolled' },
    { id: 4, student_id: 4, academic_year_id: 1, class_id: 2, enrollment_date: '2026-01-12', status: 'enrolled' },
    { id: 5, student_id: 5, academic_year_id: 1, class_id: 1, enrollment_date: '2026-01-12', status: 'enrolled' },
  ] as Enrollment[],

  attendance: [
    { id: 1, enrollment_id: 1, attendance_date: '2026-12-01', status: 'present', remarks: 'On time' },
    { id: 2, enrollment_id: 2, attendance_date: '2026-12-01', status: 'present', remarks: '' },
    { id: 3, enrollment_id: 3, attendance_date: '2026-12-01', status: 'absent', remarks: 'Sick leave' },
    { id: 4, enrollment_id: 4, attendance_date: '2026-12-01', status: 'present', remarks: '' },
    { id: 5, enrollment_id: 5, attendance_date: '2026-12-01', status: 'late', remarks: 'Bus breakdown' },
  ] as AttendanceRecord[],

  assessments: [
    { id: 1, class_subject_id: 1, term_id: 1, assessment_name: 'End of Term 1 Exam - Mathematics', assessment_type: 'exam', maximum_score: 100, assessment_date: '2026-04-10' },
    { id: 2, class_subject_id: 2, term_id: 1, assessment_name: 'End of Term 1 Exam - English', assessment_type: 'exam', maximum_score: 100, assessment_date: '2026-04-11' },
  ] as Assessment[],

  assessment_results: [
    { id: 1, assessment_id: 1, enrollment_id: 1, score: 78, remarks: 'Good work' },
    { id: 2, assessment_id: 2, enrollment_id: 1, score: 82, remarks: 'Excellent' },
    { id: 3, assessment_id: 1, enrollment_id: 2, score: 85, remarks: 'Distinction' },
    { id: 4, assessment_id: 2, enrollment_id: 2, score: 80, remarks: 'Very good' },
    { id: 5, assessment_id: 1, enrollment_id: 5, score: 76, remarks: 'Satisfactory' },
  ] as AssessmentResult[],

  fee_types: [
    { id: 1, fee_name: 'Tuition & Academic Levy', description: 'Standard school term fee' },
    { id: 2, fee_name: 'PTA Development Fund', description: 'Parent-Teacher Association fund' },
  ] as FeeType[],

  invoices: [
    { id: 1, enrollment_id: 1, term_id: 1, invoice_number: 'INV-2026-001', invoice_date: '2026-01-15', due_date: '2026-02-15', status: 'paid' },
    { id: 2, enrollment_id: 2, term_id: 1, invoice_number: 'INV-2026-002', invoice_date: '2026-01-15', due_date: '2026-02-15', status: 'partially_paid' },
    { id: 3, enrollment_id: 3, term_id: 1, invoice_number: 'INV-2026-003', invoice_date: '2026-01-15', due_date: '2026-02-15', status: 'paid' },
    { id: 4, enrollment_id: 4, term_id: 1, invoice_number: 'INV-2026-004', invoice_date: '2026-01-15', due_date: '2026-02-15', status: 'unpaid' },
  ] as Invoice[],

  invoice_items: [
    { id: 1, invoice_id: 1, fee_type_id: 1, description: 'Term 1 Tuition', amount: 1000.00 },
    { id: 2, invoice_id: 1, fee_type_id: 2, description: 'PTA Fund', amount: 200.00 },
    { id: 3, invoice_id: 2, fee_type_id: 1, description: 'Term 1 Tuition', amount: 1000.00 },
    { id: 4, invoice_id: 2, fee_type_id: 2, description: 'PTA Fund', amount: 200.00 },
  ],

  payments: [
    { id: 1, invoice_id: 1, amount: 1200.00, payment_method: 'mobile_money', transaction_reference: 'MM2026011501', payment_date: '2026-01-18', notes: 'Paid in full via Airtel Money' },
    { id: 2, invoice_id: 2, amount: 600.00, payment_method: 'bank_transfer', transaction_reference: 'BT2026012099', payment_date: '2026-01-20', notes: 'First installment' },
    { id: 3, invoice_id: 3, amount: 1200.00, payment_method: 'cash', transaction_reference: 'CASH-9981', payment_date: '2026-01-19', notes: 'Paid at bursary' },
  ] as Payment[],

  timetable_lessons: [
    { id: 1, class_subject_id: 1, day_of_week: 1, start_time: '08:00', end_time: '09:00', room: 'Room 10A' },
    { id: 2, class_subject_id: 2, day_of_week: 1, start_time: '09:00', end_time: '10:00', room: 'Room 10A' },
    { id: 3, class_subject_id: 3, day_of_week: 2, start_time: '10:30', end_time: '11:30', xlab: 'Lab 1', room: 'Science Lab 1' },
  ] as TimetableLesson[],

  announcements: [
    { id: 1, title: 'School Reopens on 5th January 2027', message: 'All students are expected to report back to school by 08:00 hours in full uniform with boarding requirements cleared.', audience: 'all', published_by: 'p-admin', published_at: '2026-12-10' },
    { id: 2, title: 'Mid-Term Exams Next Week', message: 'Mid-term examinations will commence on Monday. Timetables have been pinned on notice boards and student portals.', audience: 'students', published_by: 'p-teacher1', published_at: '2026-12-05' },
    { id: 3, title: 'School Fees Deadline: 15th Dec 2026', message: 'Parents and guardians are reminded to clear outstanding school fee balances before the end of term exams.', audience: 'parents', published_by: 'p-bursar', published_at: '2026-12-01' },
  ] as Announcement[],
};

export function getDb(): typeof defaultData {
  if (typeof window === 'undefined') return defaultData;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return defaultData;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return defaultData;
  }
}

export function saveDb(data: typeof defaultData) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
