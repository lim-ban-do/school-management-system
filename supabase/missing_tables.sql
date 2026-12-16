-- =============================================================================
-- Missing Supabase Tables for School Management System
-- Copy and run this script in Supabase Studio -> SQL Editor
-- (Your existing 20 school tables will remain untouched.)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.school_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.school_branding (
  id INTEGER PRIMARY KEY,
  school_name TEXT NOT NULL DEFAULT 'School Management System',
  logo_data_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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

-- Enable Row Level Security (server routes access these via SUPABASE_SECRET_KEY)
ALTER TABLE public.school_app_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_branding ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.published_results ENABLE ROW LEVEL SECURITY;
