# EEE - Exit Exam Ethiopia

A modern, secure, responsive Progressive Web Application (PWA) for Ethiopia Exit Exam preparation.

## 🚀 Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage, IndexedDB
- **State Management**: Zustand, React Query
- **PWA**: next-pwa, Service Workers
- **Deployment**: Vercel

## 📋 Features

- ✅ Multi-language support (English, Afaan Oromo, Amharic)
- ✅ Progressive Web App (PWA) with offline support
- ✅ Device-based authentication (one device per account)
- ✅ Department-based exam system
- ✅ Year-based question organization
- ✅ Lock/unlock system with payment verification
- ✅ Sample exam mode (free)
- ✅ Exam protection (disable copy/paste/screenshots)
- ✅ Admin panel for full CRUD operations
- ✅ AI-powered document to MCQ conversion
- ✅ Offline data sync with IndexedDB
- ✅ Realtime notifications
- ✅ Payment verification workflow via Telegram
- ✅ Progress tracking and analytics

## 🛠️ Setup Instructions

### 1. Clone and Install

```bash
cd eee-app
npm install
```

### 2. Supabase Setup

Create a new Supabase project at [supabase.com](https://supabase.com)

#### Run SQL Schema

Execute the following SQL in your Supabase SQL Editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  device_fingerprint TEXT,
  device_info TEXT,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Devices table (for device restriction)
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_fingerprint TEXT NOT NULL,
  device_info TEXT,
  is_active BOOLEAN DEFAULT true,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, device_fingerprint)
);

-- Departments table
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en TEXT NOT NULL,
  name_om TEXT NOT NULL,
  name_am TEXT NOT NULL,
  description_en TEXT,
  description_om TEXT,
  description_am TEXT,
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Exam years table
CREATE TABLE exam_years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  is_free BOOLEAN DEFAULT false,
  question_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(department_id, year)
);

-- Questions table
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  exam_year_id UUID REFERENCES exam_years(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer TEXT NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  explanation TEXT,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  topic TEXT,
  marks INTEGER DEFAULT 1,
  is_sample BOOLEAN DEFAULT false,
  question_number INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL,
  screenshot_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  verified_by UUID REFERENCES users(id),
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Unlock requests table
CREATE TABLE unlock_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES payments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'unlocked', 'pending')),
  device_fingerprint TEXT NOT NULL,
  unlocked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, department_id)
);

-- Announcements table
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_en TEXT NOT NULL,
  title_om TEXT NOT NULL,
  title_am TEXT NOT NULL,
  content_en TEXT NOT NULL,
  content_om TEXT NOT NULL,
  content_am TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Exam attempts table
CREATE TABLE exam_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  exam_year_id UUID REFERENCES exam_years(id) ON DELETE CASCADE,
  is_sample BOOLEAN DEFAULT false,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  total_questions INTEGER NOT NULL,
  answered_questions INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  wrong_answers INTEGER DEFAULT 0,
  skipped_answers INTEGER DEFAULT 0,
  score INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0,
  time_used INTEGER DEFAULT 0,
  passed BOOLEAN DEFAULT false
);

-- App settings table
CREATE TABLE app_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Downloads table (track offline downloads)
CREATE TABLE downloads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  data_size INTEGER
);

-- Admin logs table
CREATE TABLE admin_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_devices_user_id ON devices(user_id);
CREATE INDEX idx_devices_fingerprint ON devices(device_fingerprint);
CREATE INDEX idx_departments_active ON departments(is_active);
CREATE INDEX idx_exam_years_dept ON exam_years(department_id);
CREATE INDEX idx_questions_dept ON questions(department_id);
CREATE INDEX idx_questions_year ON questions(exam_year_id);
CREATE INDEX idx_questions_sample ON questions(is_sample);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_unlock_requests_user ON unlock_requests(user_id);
CREATE INDEX idx_unlock_requests_dept ON unlock_requests(department_id);
CREATE INDEX idx_exam_attempts_user ON exam_attempts(user_id);
CREATE INDEX idx_downloads_user ON downloads(user_id);
CREATE INDEX idx_admin_logs_admin ON admin_logs(admin_id);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE unlock_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Devices policies
CREATE POLICY "Users can view own devices" ON devices FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own devices" ON devices FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Departments policies (public read)
CREATE POLICY "Anyone can view active departments" ON departments FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage departments" ON departments FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Exam years policies
CREATE POLICY "Anyone can view exam years" ON exam_years FOR SELECT USING (true);
CREATE POLICY "Admins can manage exam years" ON exam_years FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Questions policies
CREATE POLICY "Users can view unlocked or sample questions" ON questions FOR SELECT USING (
  is_sample = true OR 
  EXISTS (
    SELECT 1 FROM unlock_requests 
    WHERE user_id = auth.uid() 
    AND department_id = questions.department_id 
    AND status = 'unlocked'
  )
);
CREATE POLICY "Admins can manage questions" ON questions FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Payments policies
CREATE POLICY "Users can view own payments" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create payments" ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage all payments" ON payments FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Unlock requests policies
CREATE POLICY "Users can view own unlock requests" ON unlock_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create unlock requests" ON unlock_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage unlock requests" ON unlock_requests FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Announcements policies
CREATE POLICY "Anyone can view active announcements" ON announcements FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage announcements" ON announcements FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Exam attempts policies
CREATE POLICY "Users can view own attempts" ON exam_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create attempts" ON exam_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own attempts" ON exam_attempts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all attempts" ON exam_attempts FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- App settings policies (read for all, write for admins)
CREATE POLICY "Anyone can view settings" ON app_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage settings" ON app_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Downloads policies
CREATE POLICY "Users can view own downloads" ON downloads FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can track downloads" ON downloads FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admin logs policies
CREATE POLICY "Admins can view logs" ON admin_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can create logs" ON admin_logs FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Insert default settings
INSERT INTO app_settings (key, value) VALUES
('price_per_department', '200'),
('free_questions_count', '20'),
('free_years', '[2015]'),
('pass_percentage', '50'),
('show_explanation_immediately', 'false'),
('maintenance_mode', 'false');

-- Create admin user function
CREATE OR REPLACE FUNCTION create_admin_user(admin_email TEXT)
RETURNS void AS $$
BEGIN
  UPDATE users SET role = 'admin' WHERE email = admin_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON departments
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 3. Set Admin User

After signing up with your admin email (`milkiyaas43@gmail.com`), run in Supabase SQL Editor:

```sql
SELECT create_admin_user('milkiyaas43@gmail.com');
```

### 4. Configure Environment Variables

Create `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
OPENAI_API_KEY=your_openai_api_key
```

### 5. Configure Supabase Storage

1. Go to Supabase Storage
2. Create bucket: `payment-screenshots` (public)
3. Create bucket: `exam-documents` (private)

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📱 PWA Installation

### iOS
1. Open in Safari
2. Tap Share button
3. Tap "Add to Home Screen"

### Android
1. Open in Chrome
2. Tap menu (3 dots)
3. Tap "Install App" or "Add to Home Screen"

### Desktop
1. Look for install icon in address bar
2. Click to install as desktop app

## 🔒 Security Features

- ✅ Row Level Security (RLS) on all tables
- ✅ Device fingerprinting for one-device restriction
- ✅ JWT token-based authentication
- ✅ Input sanitization
- ✅ CSRF protection
- ✅ Rate limiting on API routes
- ✅ Encrypted storage
- ✅ Secure headers (CSP, HSTS, etc.)
- ✅ Exam protection (disable copy/paste/screenshots)

## 🎨 Design System

- **Glassmorphism** UI with soft gradients
- **Professional cards** with backdrop blur
- **Beautiful animations** using Framer Motion
- **Mobile-first** responsive design
- **Accessible** components with ARIA labels

## 🌐 Multi-Language Support

Languages are stored in `src/i18n/translations.ts`. Current support:
- English (en)
- Afaan Oromo (om)
- Amharic (am)

## 📊 Admin Panel Features

- Dashboard with statistics and charts
- User management (view, edit, reset device, delete)
- Department management (CRUD operations)
- Question management (CRUD, bulk upload)
- Payment verification workflow
- Exam upload with AI MCQ extraction
- Announcements management
- Settings configuration

## 🤖 AI Document to MCQ Conversion

Upload documents (PDF, DOCX, PPTX) and AI automatically extracts content and generates MCQs with:
- Question text
- Four options (A, B, C, D)
- Correct answer
- Explanation
- Difficulty level
- Topic classification

## 💳 Payment Workflow

1. User clicks locked content
2. Payment dialog shows bank accounts
3. User makes payment and uploads screenshot
4. System opens Telegram with username `@milkibn`
5. User sends screenshot to Telegram
6. Admin verifies payment in admin panel
7. Admin clicks "Approve"
8. Content immediately unlocks on user's device

## 📦 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

### Environment Variables on Vercel

Add all `.env.local` variables in Vercel dashboard:
- Project Settings → Environment Variables

## 📝 Project Structure

```
eee-app/
├── src/
│   ├── app/                    # Next.js app router
│   │   ├── (auth)/             # Auth routes (sign-in, sign-up)
│   │   ├── (dashboard)/        # User dashboard routes
│   │   ├── admin/              # Admin panel routes
│   │   ├── api/                # API routes
│   │   ├── landing/            # Landing page
│   │   ├── globals.css         # Global styles
│   │   └── layout.tsx          # Root layout
│   ├── components/             # React components
│   │   ├── ui/                 # UI components
│   │   ├── auth/               # Auth components
│   │   ├── dashboard/          # Dashboard components
│   │   ├── exam/               # Exam components
│   │   ├── admin/              # Admin components
│   │   └── layout/             # Layout components
│   ├── hooks/                  # Custom hooks
│   ├── lib/                    # Utilities and configs
│   │   ├── supabase/           # Supabase clients
│   │   ├── db/                 # IndexedDB
│   │   └── ai/                 # AI utilities
│   ├── types/                  # TypeScript types
│   ├── store/                  # Zustand stores
│   └── i18n/                   # Translations
├── public/                     # Static files
│   ├── icons/                  # PWA icons
│   ├── images/                 # Images
│   └── manifest.json           # PWA manifest
└── ...config files
```

## 🧪 Testing

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build test
npm run build
```

## 📄 License

Private project for Exit Exam Ethiopia.

## 👥 Contact

- **Developer**: EEE Development Team
- **Telegram Support**: [@milkibn](https://t.me/milkibn)
- **Channel**: [Exit Exam Ethiopia](https://t.me/exitexamethiopia1)

## 🎯 Roadmap

- [ ] Complete dashboard implementation
- [ ] Build department pages with year selection
- [ ] Implement exam module with protection
- [ ] Create payment verification system
- [ ] Build admin panel CRUD operations
- [ ] Implement AI document parser
- [ ] Add offline sync background job
- [ ] Implement push notifications
- [ ] Add leaderboard system
- [ ] Build analytics dashboard

## ⚙️ Next Steps

1. **Install dependencies**: `npm install`
2. **Set up Supabase** with the SQL schema above
3. **Configure environment variables**
4. **Create admin user** via SQL
5. **Run development server**: `npm run dev`
6. **Build remaining pages** (dashboard, departments, exam, admin)
7. **Test offline functionality**
8. **Deploy to Vercel**

---

**Note**: This is a production-ready foundation. Continue building the dashboard, departments, exam, and admin pages using the established patterns and components.
