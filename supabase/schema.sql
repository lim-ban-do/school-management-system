-- =============================================================================
-- School Management System — Supabase PostgreSQL Schema
-- Paste and run this script in your Supabase Dashboard -> SQL Editor
-- =============================================================================

-- 1. Primary JSONB state store used for instant atomic sync across all modules
CREATE TABLE IF NOT EXISTS public.school_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Relational Tables (20+ core school tables synced from the application)
CREATE TABLE IF NOT EXISTS public.school_branding (
  id INTEGER PRIMARY KEY,
  school_name TEXT NOT NULL DEFAULT 'School Management System',
  logo_data_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  role TEXT NOT NULL CHECK (
    role IN (
      'admin', 'headteacher', 'deputy_headteacher', 'registrar',
      'bursar', 'teacher', 'class_teacher', 'librarian', 'student', 'parent'
    )
  ),
  password_hash TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS public.academic_years (
  id BIGINT PRIMARY KEY,
  year_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.terms (
  id BIGINT PRIMARY KEY,
  academic_year_id BIGINT REFERENCES public.academic_years(id) ON DELETE CASCADE,
  term_number INTEGER NOT NULL,
  term_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.classes (
  id BIGINT PRIMARY KEY,
  grade INTEGER NOT NULL,
  stream_name TEXT NOT NULL,
  class_teacher_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.subjects (
  id BIGINT PRIMARY KEY,
  subject_name TEXT NOT NULL,
  subject_code TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.class_subjects (
  id BIGINT PRIMARY KEY,
  class_id BIGINT REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id BIGINT REFERENCES public.subjects(id) ON DELETE CASCADE,
  teacher_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.staff (
  id BIGINT PRIMARY KEY,
  profile_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  employee_number TEXT NOT NULL UNIQUE,
  job_title TEXT NOT NULL,
  department TEXT NOT NULL,
  employment_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS public.students (
  id BIGINT PRIMARY KEY,
  profile_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  admission_number TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  middle_name TEXT DEFAULT '',
  last_name TEXT NOT NULL,
  sex TEXT NOT NULL,
  date_of_birth DATE,
  address TEXT DEFAULT '',
  enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS public.guardians (
  id BIGINT PRIMARY KEY,
  profile_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  address TEXT DEFAULT '',
  occupation TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.student_guardians (
  student_id BIGINT REFERENCES public.students(id) ON DELETE CASCADE,
  guardian_id BIGINT REFERENCES public.guardians(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (student_id, guardian_id)
);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id BIGINT PRIMARY KEY,
  student_id BIGINT REFERENCES public.students(id) ON DELETE CASCADE,
  academic_year_id BIGINT REFERENCES public.academic_years(id) ON DELETE CASCADE,
  class_id BIGINT REFERENCES public.classes(id) ON DELETE CASCADE,
  enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'enrolled'
);

CREATE TABLE IF NOT EXISTS public.attendance (
  id BIGINT PRIMARY KEY,
  enrollment_id BIGINT REFERENCES public.enrollments(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  remarks TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.assessments (
  id BIGINT PRIMARY KEY,
  class_subject_id BIGINT REFERENCES public.class_subjects(id) ON DELETE CASCADE,
  term_id BIGINT REFERENCES public.terms(id) ON DELETE CASCADE,
  assessment_name TEXT NOT NULL,
  assessment_type TEXT NOT NULL,
  maximum_score NUMERIC NOT NULL DEFAULT 100,
  assessment_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.assessment_results (
  id BIGINT PRIMARY KEY,
  assessment_id BIGINT REFERENCES public.assessments(id) ON DELETE CASCADE,
  enrollment_id BIGINT REFERENCES public.enrollments(id) ON DELETE CASCADE,
  score NUMERIC NOT NULL,
  remarks TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.course_results (
  id TEXT PRIMARY KEY,
  term TEXT NOT NULL,
  class_id BIGINT NOT NULL,
  subject_id BIGINT NOT NULL,
  student_id BIGINT NOT NULL,
  score NUMERIC NOT NULL CHECK (score >= 0 AND score <= 100),
  remarks TEXT DEFAULT '',
  entered_by_id TEXT NOT NULL,
  entered_by_name TEXT NOT NULL,
  updated_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS public.published_results (
  id TEXT PRIMARY KEY,
  term TEXT NOT NULL,
  class_id BIGINT NOT NULL,
  published_by TEXT NOT NULL,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS public.fee_types (
  id BIGINT PRIMARY KEY,
  fee_name TEXT NOT NULL,
  description TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.invoices (
  id BIGINT PRIMARY KEY,
  enrollment_id BIGINT REFERENCES public.enrollments(id) ON DELETE CASCADE,
  term_id BIGINT REFERENCES public.terms(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  invoice_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'unpaid'
);

CREATE TABLE IF NOT EXISTS public.invoice_items (
  id BIGINT PRIMARY KEY,
  invoice_id BIGINT REFERENCES public.invoices(id) ON DELETE CASCADE,
  fee_type_id BIGINT REFERENCES public.fee_types(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL
);

CREATE TABLE IF NOT EXISTS public.payments (
  id BIGINT PRIMARY KEY,
  invoice_id BIGINT REFERENCES public.invoices(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  transaction_reference TEXT NOT NULL,
  payment_date DATE NOT NULL,
  notes TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.timetable_lessons (
  id BIGINT PRIMARY KEY,
  class_subject_id BIGINT REFERENCES public.class_subjects(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.announcements (
  id BIGINT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  audience TEXT NOT NULL DEFAULT 'all',
  published_by TEXT NOT NULL,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Enable Row Level Security (server routes use SUPABASE_SERVICE_ROLE_KEY)
ALTER TABLE public.school_app_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_branding ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.published_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
