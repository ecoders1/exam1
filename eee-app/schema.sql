-- ============================================================
-- EEE (Exit Exam Ethiopia) - Supabase Schema
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Users (extends auth.users)
CREATE TABLE IF NOT EXISTS users (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email               TEXT UNIQUE NOT NULL,
  full_name           TEXT NOT NULL,
  role                TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  device_fingerprint  TEXT,
  device_info         TEXT,
  avatar_url          TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT true,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Devices (one active device per user)
CREATE TABLE IF NOT EXISTS devices (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_fingerprint  TEXT NOT NULL,
  device_info         TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT true,
  last_active         TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, device_fingerprint)
);

-- Departments
CREATE TABLE IF NOT EXISTS departments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en         TEXT NOT NULL,
  name_om         TEXT NOT NULL,
  name_am         TEXT NOT NULL,
  description_en  TEXT,
  description_om  TEXT,
  description_am  TEXT,
  icon            TEXT,
  color           TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Exam Years
CREATE TABLE IF NOT EXISTS exam_years (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_id   UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  year            INTEGER NOT NULL,
  is_free         BOOLEAN NOT NULL DEFAULT false,
  question_count  INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (department_id, year)
);

-- Questions
CREATE TABLE IF NOT EXISTS questions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_id   UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  exam_year_id    UUID REFERENCES exam_years(id) ON DELETE CASCADE,
  question_text   TEXT NOT NULL,
  option_a        TEXT NOT NULL,
  option_b        TEXT NOT NULL,
  option_c        TEXT NOT NULL,
  option_d        TEXT NOT NULL,
  correct_answer  TEXT NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  explanation     TEXT,
  difficulty      TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  topic           TEXT,
  marks           INTEGER NOT NULL DEFAULT 1,
  is_sample       BOOLEAN NOT NULL DEFAULT false,
  question_number INTEGER NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id   UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  amount          DECIMAL(10, 2) NOT NULL,
  payment_method  TEXT NOT NULL,
  screenshot_url  TEXT,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  verified_by     UUID REFERENCES users(id),
  verified_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Unlock Requests
CREATE TABLE IF NOT EXISTS unlock_requests (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id       UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  payment_id          UUID REFERENCES payments(id) ON DELETE SET NULL,
  status              TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'pending', 'unlocked')),
  device_fingerprint  TEXT NOT NULL,
  unlocked_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, department_id)
);

-- Announcements
CREATE TABLE IF NOT EXISTS announcements (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_en    TEXT NOT NULL,
  title_om    TEXT NOT NULL,
  title_am    TEXT NOT NULL,
  content_en  TEXT NOT NULL,
  content_om  TEXT NOT NULL,
  content_am  TEXT NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Exam Attempts
CREATE TABLE IF NOT EXISTS exam_attempts (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id       UUID REFERENCES departments(id) ON DELETE CASCADE,
  exam_year_id        UUID REFERENCES exam_years(id) ON DELETE CASCADE,
  is_sample           BOOLEAN NOT NULL DEFAULT false,
  started_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at        TIMESTAMPTZ,
  total_questions     INTEGER NOT NULL,
  answered_questions  INTEGER NOT NULL DEFAULT 0,
  correct_answers     INTEGER NOT NULL DEFAULT 0,
  wrong_answers       INTEGER NOT NULL DEFAULT 0,
  skipped_answers     INTEGER NOT NULL DEFAULT 0,
  score               INTEGER NOT NULL DEFAULT 0,
  percentage          DECIMAL(5, 2) NOT NULL DEFAULT 0,
  time_used           INTEGER NOT NULL DEFAULT 0,
  passed              BOOLEAN NOT NULL DEFAULT false
);

-- App Settings (key/value store)
CREATE TABLE IF NOT EXISTS app_settings (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key         TEXT UNIQUE NOT NULL,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Downloads (offline data tracking)
CREATE TABLE IF NOT EXISTS downloads (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  data_size     INTEGER NOT NULL DEFAULT 0
);

-- Admin Logs
CREATE TABLE IF NOT EXISTS admin_logs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action       TEXT NOT NULL,
  entity_type  TEXT NOT NULL,
  entity_id    UUID,
  details      JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_users_email           ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_role            ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_active          ON users (is_active);

CREATE INDEX IF NOT EXISTS idx_devices_user_id       ON devices (user_id);
CREATE INDEX IF NOT EXISTS idx_devices_fingerprint   ON devices (device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_devices_active        ON devices (user_id, is_active);

CREATE INDEX IF NOT EXISTS idx_departments_active    ON departments (is_active);

CREATE INDEX IF NOT EXISTS idx_exam_years_dept       ON exam_years (department_id);
CREATE INDEX IF NOT EXISTS idx_exam_years_free       ON exam_years (is_free);

CREATE INDEX IF NOT EXISTS idx_questions_dept        ON questions (department_id);
CREATE INDEX IF NOT EXISTS idx_questions_year        ON questions (exam_year_id);
CREATE INDEX IF NOT EXISTS idx_questions_sample      ON questions (is_sample);
CREATE INDEX IF NOT EXISTS idx_questions_dept_year   ON questions (department_id, exam_year_id);

CREATE INDEX IF NOT EXISTS idx_payments_user         ON payments (user_id);
CREATE INDEX IF NOT EXISTS idx_payments_dept         ON payments (department_id);
CREATE INDEX IF NOT EXISTS idx_payments_status       ON payments (status);
CREATE INDEX IF NOT EXISTS idx_payments_created      ON payments (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_unlock_user           ON unlock_requests (user_id);
CREATE INDEX IF NOT EXISTS idx_unlock_dept           ON unlock_requests (department_id);
CREATE INDEX IF NOT EXISTS idx_unlock_status         ON unlock_requests (user_id, status);

CREATE INDEX IF NOT EXISTS idx_announcements_active  ON announcements (is_active, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_attempts_user         ON exam_attempts (user_id);
CREATE INDEX IF NOT EXISTS idx_attempts_user_date    ON exam_attempts (user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_dept         ON exam_attempts (department_id);

CREATE INDEX IF NOT EXISTS idx_downloads_user        ON downloads (user_id);

CREATE INDEX IF NOT EXISTS idx_admin_logs_admin      ON admin_logs (admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created    ON admin_logs (created_at DESC);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_departments_updated_at
  BEFORE UPDATE ON departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_app_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create user profile on sign-up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role, device_fingerprint, device_info)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'user',
    NEW.raw_user_meta_data->>'device_fingerprint',
    NEW.raw_user_meta_data->>'device_info'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-update question_count in exam_years when questions change
CREATE OR REPLACE FUNCTION update_question_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.exam_year_id IS NOT NULL THEN
    UPDATE exam_years
    SET question_count = (
      SELECT COUNT(*) FROM questions WHERE exam_year_id = NEW.exam_year_id
    )
    WHERE id = NEW.exam_year_id;
  ELSIF TG_OP = 'DELETE' AND OLD.exam_year_id IS NOT NULL THEN
    UPDATE exam_years
    SET question_count = (
      SELECT COUNT(*) FROM questions WHERE exam_year_id = OLD.exam_year_id
    )
    WHERE id = OLD.exam_year_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_exam_year_question_count
  AFTER INSERT OR DELETE ON questions
  FOR EACH ROW EXECUTE FUNCTION update_question_count();

-- Promote a user to admin by email
CREATE OR REPLACE FUNCTION create_admin_user(admin_email TEXT)
RETURNS void AS $$
BEGIN
  UPDATE users SET role = 'admin' WHERE email = admin_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices           ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments       ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_years        ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments          ENABLE ROW LEVEL SECURITY;
ALTER TABLE unlock_requests   ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements     ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts     ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads         ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs        ENABLE ROW LEVEL SECURITY;

-- Helper: check if caller is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---- users ----
CREATE POLICY "users_select_own"
  ON users FOR SELECT
  USING (auth.uid() = id OR is_admin());

CREATE POLICY "users_update_own"
  ON users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "users_admin_all"
  ON users FOR ALL
  USING (is_admin());

-- ---- devices ----
CREATE POLICY "devices_select_own"
  ON devices FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "devices_insert_own"
  ON devices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "devices_update_own"
  ON devices FOR UPDATE
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "devices_delete_admin"
  ON devices FOR DELETE
  USING (is_admin());

-- ---- departments ----
CREATE POLICY "departments_select_active"
  ON departments FOR SELECT
  USING (is_active = true OR is_admin());

CREATE POLICY "departments_admin_write"
  ON departments FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "departments_admin_update"
  ON departments FOR UPDATE
  USING (is_admin());

CREATE POLICY "departments_admin_delete"
  ON departments FOR DELETE
  USING (is_admin());

-- ---- exam_years ----
CREATE POLICY "exam_years_select_all"
  ON exam_years FOR SELECT
  USING (true);

CREATE POLICY "exam_years_admin_write"
  ON exam_years FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "exam_years_admin_update"
  ON exam_years FOR UPDATE
  USING (is_admin());

CREATE POLICY "exam_years_admin_delete"
  ON exam_years FOR DELETE
  USING (is_admin());

-- ---- questions ----
-- Users can view sample questions freely;
-- locked questions only visible if department is unlocked
CREATE POLICY "questions_select_accessible"
  ON questions FOR SELECT
  USING (
    is_sample = true
    OR is_admin()
    OR EXISTS (
      SELECT 1 FROM unlock_requests
      WHERE user_id = auth.uid()
        AND department_id = questions.department_id
        AND status = 'unlocked'
    )
  );

CREATE POLICY "questions_admin_insert"
  ON questions FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "questions_admin_update"
  ON questions FOR UPDATE
  USING (is_admin());

CREATE POLICY "questions_admin_delete"
  ON questions FOR DELETE
  USING (is_admin());

-- ---- payments ----
CREATE POLICY "payments_select_own"
  ON payments FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "payments_insert_own"
  ON payments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "payments_admin_update"
  ON payments FOR UPDATE
  USING (is_admin());

CREATE POLICY "payments_admin_delete"
  ON payments FOR DELETE
  USING (is_admin());

-- ---- unlock_requests ----
CREATE POLICY "unlock_select_own"
  ON unlock_requests FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "unlock_insert_own"
  ON unlock_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "unlock_update_admin"
  ON unlock_requests FOR UPDATE
  USING (is_admin());

CREATE POLICY "unlock_delete_admin"
  ON unlock_requests FOR DELETE
  USING (is_admin());

-- ---- announcements ----
CREATE POLICY "announcements_select_active"
  ON announcements FOR SELECT
  USING (is_active = true OR is_admin());

CREATE POLICY "announcements_admin_write"
  ON announcements FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "announcements_admin_update"
  ON announcements FOR UPDATE
  USING (is_admin());

CREATE POLICY "announcements_admin_delete"
  ON announcements FOR DELETE
  USING (is_admin());

-- ---- exam_attempts ----
CREATE POLICY "attempts_select_own"
  ON exam_attempts FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "attempts_insert_own"
  ON exam_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "attempts_update_own"
  ON exam_attempts FOR UPDATE
  USING (auth.uid() = user_id);

-- ---- app_settings ----
CREATE POLICY "settings_select_all"
  ON app_settings FOR SELECT
  USING (true);

CREATE POLICY "settings_admin_write"
  ON app_settings FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "settings_admin_update"
  ON app_settings FOR UPDATE
  USING (is_admin());

-- ---- downloads ----
CREATE POLICY "downloads_select_own"
  ON downloads FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "downloads_insert_own"
  ON downloads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ---- admin_logs ----
CREATE POLICY "logs_select_admin"
  ON admin_logs FOR SELECT
  USING (is_admin());

CREATE POLICY "logs_insert_admin"
  ON admin_logs FOR INSERT
  WITH CHECK (is_admin());

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

-- Payment screenshots (public readable, authenticated write)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'payment-screenshots',
  'payment-screenshots',
  true,
  10485760,  -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Exam documents (private, admin only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'exam-documents',
  'exam-documents',
  false,
  52428800,  -- 50 MB
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: payment-screenshots
CREATE POLICY "payment_screenshots_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'payment-screenshots'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "payment_screenshots_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'payment-screenshots');

CREATE POLICY "payment_screenshots_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'payment-screenshots'
    AND is_admin()
  );

-- Storage RLS: exam-documents
CREATE POLICY "exam_documents_admin_only"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'exam-documents'
    AND is_admin()
  )
  WITH CHECK (
    bucket_id = 'exam-documents'
    AND is_admin()
  );

-- ============================================================
-- SEED DATA
-- ============================================================

-- Default app settings
INSERT INTO app_settings (key, value) VALUES
  ('price_per_department',          '"200"'),
  ('free_questions_count',          '"20"'),
  ('free_years',                    '[2015]'),
  ('pass_percentage',               '"50"'),
  ('show_explanation_immediately',  '"false"'),
  ('maintenance_mode',              '"false"')
ON CONFLICT (key) DO NOTHING;

-- Sample departments (add more as needed)
INSERT INTO departments (name_en, name_om, name_am, description_en, description_om, description_am, icon, color, is_active)
VALUES
  (
    'Computer Science',
    'Saayinsii Kompiyuutaraa',
    'የኮምፒዩተር ሳይንስ',
    'Software engineering, algorithms, data structures, and programming',
    'Injiniyeringii softweerii, algoritimii, sirna deetaa fi piroogramii',
    'ሶፍትዌር ኢንጅነሪንግ፣ አልጎሪዝም፣ የዳታ መዋቅሮች እና ፕሮግራሚንግ',
    '💻', '#3b82f6', true
  ),
  (
    'Civil Engineering',
    'Injiniyeringii Siivil',
    'ሲቪል ኢንጅነሪንግ',
    'Structural engineering, construction, materials, and surveying',
    'Injiniyeringii caasaa, ijaarsa, meeshaalee fi safaruu',
    'መዋቅራዊ ኢንጅነሪንግ፣ ግንባታ፣ ቁሳቁሶች እና ቅየሳ',
    '🏗️', '#f59e0b', true
  ),
  (
    'Electrical Engineering',
    'Injiniyeringii Electrikaa',
    'ኤሌክትሪካል ኢንጅነሪንግ',
    'Power systems, electronics, telecommunications, and control',
    'Sirna humna, elektroniksi, teelekoomunikeeshinii fi too''annoo',
    'የኃይል ሥርዓቶች፣ ኤሌክትሮኒክስ፣ ቴሌኮሙኒኬሽን እና ቁጥጥር',
    '⚡', '#8b5cf6', true
  ),
  (
    'Medicine',
    'Ogeessa Fayyaa',
    'ሕክምና',
    'Clinical medicine, anatomy, physiology, and pharmacology',
    'Waldhaansa kilinikaa, anatoomii, fiiziyooloojii fi farmaakoloojii',
    'ክሊኒካዊ ሕክምና፣ አናቶሚ፣ ፊዚዮሎጂ እና ፋርማኮሎጂ',
    '🏥', '#10b981', true
  ),
  (
    'Accounting & Finance',
    'Herregaa fi Maallaqaa',
    'አካውንቲንግ እና ፋይናንስ',
    'Financial accounting, auditing, taxation, and management',
    'Herrega maallaqaa, dhugoomfachuu, gibiraa fi bulchiinsa',
    'የፋይናንስ አካውንቲንግ፣ ኦዲቲንግ፣ ታክስ እና አስተዳደር',
    '💰', '#f97316', true
  ),
  (
    'Law',
    'Seeraa',
    'ሕግ',
    'Constitutional law, criminal law, civil law, and human rights',
    'Seeraa heeraa, seeraa yakka, seeraa sivil fi mirga namaa',
    'ሕገ መንግሥታዊ ሕግ፣ የወንጀል ሕግ፣ ሲቪል ሕግ እና የሰብዓዊ መብቶች',
    '⚖️', '#ec4899', true
  )
ON CONFLICT DO NOTHING;

-- ============================================================
-- AFTER SETUP: PROMOTE ADMIN USER
-- Run this after signing up with your admin email:
--
--   SELECT create_admin_user('milkiyaas43@gmail.com');
--
-- ============================================================
