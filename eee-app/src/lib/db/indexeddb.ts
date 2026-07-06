import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Department, Question, ExamYear, AppSettings, Announcement } from '@/types'

interface EEEDatabase extends DBSchema {
  departments: {
    key: string
    value: Department
    indexes: { 'by-active': boolean }
  }
  exam_years: {
    key: string
    value: ExamYear
    indexes: { 'by-department': string }
  }
  questions: {
    key: string
    value: Question
    indexes: { 'by-department': string; 'by-year': string; 'by-sample': boolean }
  }
  settings: {
    key: string
    value: { key: string; value: any }
  }
  announcements: {
    key: string
    value: Announcement
  }
  unlocked_departments: {
    key: string
    value: { department_id: string; unlocked_at: string }
  }
  exam_attempts: {
    key: string
    value: { id: string; data: any; synced: boolean }
  }
}

let db: IDBPDatabase<EEEDatabase> | null = null

export async function getDB(): Promise<IDBPDatabase<EEEDatabase>> {
  if (db) return db

  db = await openDB<EEEDatabase>('eee-app', 1, {
    upgrade(database) {
      // Departments
      const deptStore = database.createObjectStore('departments', { keyPath: 'id' })
      deptStore.createIndex('by-active', 'is_active')

      // Exam Years
      const yearsStore = database.createObjectStore('exam_years', { keyPath: 'id' })
      yearsStore.createIndex('by-department', 'department_id')

      // Questions
      const questionsStore = database.createObjectStore('questions', { keyPath: 'id' })
      questionsStore.createIndex('by-department', 'department_id')
      questionsStore.createIndex('by-year', 'exam_year_id')
      questionsStore.createIndex('by-sample', 'is_sample')

      // Settings
      database.createObjectStore('settings', { keyPath: 'key' })

      // Announcements
      database.createObjectStore('announcements', { keyPath: 'id' })

      // Unlocked departments
      database.createObjectStore('unlocked_departments', { keyPath: 'department_id' })

      // Exam attempts (for offline sync)
      database.createObjectStore('exam_attempts', { keyPath: 'id' })
    },
  })

  return db
}

// Departments
export async function saveDepartments(departments: Department[]): Promise<void> {
  const database = await getDB()
  const tx = database.transaction('departments', 'readwrite')
  await Promise.all(departments.map(dept => tx.store.put(dept)))
  await tx.done
}

export async function getDepartments(): Promise<Department[]> {
  const database = await getDB()
  return database.getAll('departments')
}

// Exam Years
export async function saveExamYears(years: ExamYear[]): Promise<void> {
  const database = await getDB()
  const tx = database.transaction('exam_years', 'readwrite')
  await Promise.all(years.map(year => tx.store.put(year)))
  await tx.done
}

export async function getExamYearsByDepartment(departmentId: string): Promise<ExamYear[]> {
  const database = await getDB()
  const index = database.transaction('exam_years').store.index('by-department')
  return index.getAll(departmentId)
}

// Questions
export async function saveQuestions(questions: Question[]): Promise<void> {
  const database = await getDB()
  const tx = database.transaction('questions', 'readwrite')
  await Promise.all(questions.map(q => tx.store.put(q)))
  await tx.done
}

export async function getQuestionsByDepartment(departmentId: string): Promise<Question[]> {
  const database = await getDB()
  const index = database.transaction('questions').store.index('by-department')
  return index.getAll(departmentId)
}

export async function getQuestionsByYear(yearId: string): Promise<Question[]> {
  const database = await getDB()
  const index = database.transaction('questions').store.index('by-year')
  return index.getAll(yearId)
}

export async function getSampleQuestions(): Promise<Question[]> {
  const database = await getDB()
  const allQuestions = await database.getAll('questions')
  return allQuestions.filter(q => q.is_sample)
}

// Settings
export async function saveSetting(key: string, value: any): Promise<void> {
  const database = await getDB()
  await database.put('settings', { key, value })
}

export async function getSetting(key: string): Promise<any> {
  const database = await getDB()
  const record = await database.get('settings', key)
  return record?.value
}

// Announcements
export async function saveAnnouncements(announcements: Announcement[]): Promise<void> {
  const database = await getDB()
  const tx = database.transaction('announcements', 'readwrite')
  await Promise.all(announcements.map(a => tx.store.put(a)))
  await tx.done
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const database = await getDB()
  return database.getAll('announcements')
}

// Unlocked departments
export async function saveUnlockedDepartment(departmentId: string): Promise<void> {
  const database = await getDB()
  await database.put('unlocked_departments', {
    department_id: departmentId,
    unlocked_at: new Date().toISOString(),
  })
}

export async function getUnlockedDepartments(): Promise<string[]> {
  const database = await getDB()
  const records = await database.getAll('unlocked_departments')
  return records.map(r => r.department_id)
}

// Exam attempts (offline sync)
export async function saveExamAttemptOffline(attempt: any): Promise<void> {
  const database = await getDB()
  await database.put('exam_attempts', {
    id: attempt.id,
    data: attempt,
    synced: false,
  })
}

export async function getUnsyncedAttempts(): Promise<any[]> {
  const database = await getDB()
  const all = await database.getAll('exam_attempts')
  return all.filter(a => !a.synced).map(a => a.data)
}

export async function markAttemptSynced(id: string): Promise<void> {
  const database = await getDB()
  const record = await database.get('exam_attempts', id)
  if (record) {
    await database.put('exam_attempts', { ...record, synced: true })
  }
}

// Clear all data
export async function clearAllData(): Promise<void> {
  const database = await getDB()
  const stores: Array<keyof EEEDatabase> = [
    'departments', 'exam_years', 'questions', 'settings',
    'announcements', 'unlocked_departments', 'exam_attempts'
  ]
  
  for (const store of stores) {
    await database.clear(store)
  }
}

// Storage info
export async function getStorageInfo(): Promise<{ used: number; quota: number }> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate()
    return {
      used: estimate.usage || 0,
      quota: estimate.quota || 0,
    }
  }
  return { used: 0, quota: 0 }
}
