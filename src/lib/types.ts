export type LessonStatus = 'not-started' | 'learning' | 'practicing' | 'needs-revision' | 'completed' | 'mastered'
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type Priority = 1 | 2 | 3 | 4 | 5 | 6

export interface Course {
  id: string
  track: string
  title: string
  description: string
  difficulty: Difficulty
  durationHours: number
  priority: Priority
  prerequisites: string[] // course ids
  objectives: string[]
  topics: string[] // lessons
  resources: { title: string; url: string; kind: string }[]
  project?: string
}

export interface Track {
  id: string
  label: string
  title: string
  description: string
  priority: Priority
  courses: Course[]
}

export interface Task {
  id: string
  title: string
  description?: string
  status: 'todo' | 'in-progress' | 'done' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  dueDate?: string
  estimatedMinutes?: number
  actualMinutes?: number
  courseId?: string
  projectId?: string
  createdAt: string
}

export interface Note {
  id: string
  title: string
  body: string
  category: string
  tags: string[]
  courseId?: string
  favorite: boolean
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  courseId?: string
  category: string
  status: 'idea' | 'research' | 'data' | 'development' | 'testing' | 'deployment' | 'documentation' | 'completed'
  problem: string
  objectives: string
  stack: string
  github?: string
  liveUrl?: string
  reflection?: string
  checklist: Record<string, boolean>
  createdAt: string
}

export interface Skill {
  id: string
  name: string
  category: string
  level: number // 1..5
  confidence: number // 1..5
  evidence: string[]
  lastPracticed?: string
  nextAction?: string
}

export interface Flashcard {
  id: string
  question: string
  answer: string
  courseId?: string
  topic: string
  difficulty: number
  confidence: number
  nextReview: string
  reviewCount: number
  mistakes: number
}

export interface QuizAttempt {
  id: string
  quizTitle: string
  courseId?: string
  score: number
  total: number
  date: string
  weakTopics: string[]
}

export interface FocusSession {
  id: string
  startedAt: string
  minutes: number
  courseId?: string
  taskId?: string
  objective?: string
  notes?: string
  distractions?: string[]
}

export interface SemesterSubject {
  id: string
  semester: number
  name: string
  code?: string
  credits?: number
  faculty?: string
  marks?: number
  totalMarks?: number
  attendancePct?: number
  mappedTrackId?: string
  notes?: string
}

export interface Assignment {
  id: string
  title: string
  subjectId?: string
  dueDate: string
  status: 'pending' | 'submitted' | 'graded'
  marks?: number
}

export interface JobApplication {
  id: string
  company: string
  role: string
  status: 'interested' | 'applied' | 'assessment' | 'interview' | 'rejected' | 'offer' | 'accepted'
  appliedDate: string
  notes?: string
}

export interface Resource {
  id: string
  title: string
  url: string
  kind: string
  courseId?: string
  status: 'saved' | 'in-progress' | 'completed'
  rating: number
}

export interface Paper {
  id: string
  title: string
  authors: string
  year: number
  venue: string
  url?: string
  status: 'to-read' | 'reading' | 'reviewed' | 'implemented'
  abstract?: string
  understanding?: string
}

export interface Exercise {
  id: string
  title: string
  kind: 'python' | 'sql' | 'dsa' | 'stats' | 'ml'
  difficulty: Difficulty
  courseId?: string
  question: string
  expectedOutput?: string
  externalUrl?: string
  status: 'not-started' | 'attempted' | 'solved'
  attempts: number
}

export interface PlanBlock {
  id: string
  date: string
  start: string
  end: string
  title: string
  kind: string
  confirmed: boolean
  done: boolean
  actualMinutes?: number
}

export interface LessonProgress {
  courseId: string
  lesson: string
  status: LessonStatus
  confidence: number
  evidence: { understanding: boolean; practice: boolean; assessment: boolean; revision: boolean; implementation: boolean }
  updatedAt: string
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  primaryCloud: 'AWS' | 'Azure' | 'GCP'
  dailyTargetMinutes: number
  targetJobYear: number
  targetSeniorYear: number
  specialization: string
}
