export type Language = 'en' | 'om' | 'am'

export type UserRole = 'user' | 'admin'

export type DifficultyLevel = 'easy' | 'medium' | 'hard'

export type PaymentStatus = 'pending' | 'approved' | 'rejected'

export type UnlockStatus = 'locked' | 'unlocked' | 'pending'

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  device_fingerprint?: string
  device_info?: string
  avatar_url?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Department {
  id: string
  name_en: string
  name_om: string
  name_am: string
  description_en?: string
  description_om?: string
  description_am?: string
  icon?: string
  color?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ExamYear {
  id: string
  department_id: string
  year: number
  is_free: boolean
  question_count: number
  created_at: string
}

export interface Question {
  id: string
  department_id: string
  exam_year_id?: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_answer: 'A' | 'B' | 'C' | 'D'
  explanation?: string
  difficulty: DifficultyLevel
  topic?: string
  marks: number
  is_sample: boolean
  question_number: number
  created_at: string
}

export interface Payment {
  id: string
  user_id: string
  department_id: string
  amount: number
  payment_method: string
  screenshot_url?: string
  status: PaymentStatus
  verified_by?: string
  verified_at?: string
  created_at: string
  users?: User
  departments?: Department
}

export interface UnlockRequest {
  id: string
  user_id: string
  department_id: string
  payment_id?: string
  status: UnlockStatus
  device_fingerprint: string
  unlocked_at?: string
  created_at: string
}

export interface Announcement {
  id: string
  title_en: string
  title_om: string
  title_am: string
  content_en: string
  content_om: string
  content_am: string
  is_active: boolean
  created_at: string
}

export interface ExamAttempt {
  id: string
  user_id: string
  department_id?: string
  exam_year_id?: string
  is_sample: boolean
  started_at: string
  completed_at?: string
  total_questions: number
  answered_questions: number
  correct_answers: number
  wrong_answers: number
  skipped_answers: number
  score: number
  percentage: number
  time_used: number
  passed: boolean
}

export interface UserAnswer {
  question_id: string
  selected_answer: 'A' | 'B' | 'C' | 'D' | null
  is_correct: boolean
  is_bookmarked: boolean
  is_review_later: boolean
  time_spent: number
}

export interface AppSettings {
  price_per_department: number
  free_questions_count: number
  free_years: number[]
  pass_percentage: number
  show_explanation_immediately: boolean
  maintenance_mode: boolean
}

export interface Download {
  id: string
  user_id: string
  department_id: string
  downloaded_at: string
  data_size: number
}

export interface AdminLog {
  id: string
  admin_id: string
  action: string
  entity_type: string
  entity_id?: string
  details?: Record<string, any>
  created_at: string
}

// UI State types
export interface ExamState {
  questions: Question[]
  currentIndex: number
  answers: Map<string, UserAnswer>
  timeRemaining: number
  isSubmitted: boolean
  showExplanation: boolean
}

export interface PaginationParams {
  page: number
  pageSize: number
  total: number
}

export interface ApiResponse<T> {
  data: T | null
  error: string | null
  success: boolean
}
