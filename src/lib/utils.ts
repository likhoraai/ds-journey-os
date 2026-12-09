import { ALL_COURSES, TOTAL_LESSONS, courseById } from '../data/curriculum'
import type { LessonProgress, LessonStatus } from './types'

export const STATUS_LABELS: Record<LessonStatus, string> = {
  'not-started': 'Not Started', learning: 'Learning', practicing: 'Practicing',
  'needs-revision': 'Needs Revision', completed: 'Completed', mastered: 'Mastered',
}
export const STATUS_ORDER: LessonStatus[] = ['not-started', 'learning', 'practicing', 'needs-revision', 'completed', 'mastered']

export function progressKey(courseId: string, lesson: string): string {
  return `${courseId}::${lesson}`
}

export function getLessonProgress(lp: Record<string, LessonProgress>, courseId: string, lesson: string): LessonProgress | undefined {
  return lp[progressKey(courseId, lesson)]
}

/** Mastery is earned, never automatic: all five evidence checks are required. */
export function isMasteryEligible(p?: LessonProgress): boolean {
  if (!p) return false
  return Object.values(p.evidence).every(Boolean)
}

export function courseProgress(lp: Record<string, LessonProgress>, courseId: string): { done: number; mastered: number; total: number; pct: number } {
  const course = courseById(courseId)
  if (!course) return { done: 0, mastered: 0, total: 0, pct: 0 }
  let done = 0, mastered = 0
  for (const lesson of course.topics) {
    const p = getLessonProgress(lp, courseId, lesson)
    if (p && (p.status === 'completed' || p.status === 'mastered')) done++
    if (p && p.status === 'mastered' && isMasteryEligible(p)) mastered++
  }
  return { done, mastered, total: course.topics.length, pct: course.topics.length ? Math.round((done / course.topics.length) * 100) : 0 }
}

export function overallProgress(lp: Record<string, LessonProgress>): { done: number; mastered: number; total: number; pct: number } {
  let done = 0, mastered = 0
  for (const key of Object.keys(lp)) {
    const p = lp[key]
    if (p.status === 'completed' || p.status === 'mastered') done++
    if (p.status === 'mastered' && isMasteryEligible(p)) mastered++
  }
  return { done, mastered, total: TOTAL_LESSONS, pct: TOTAL_LESSONS ? Math.round((done / TOTAL_LESSONS) * 100) : 0 }
}

/** Missing prerequisites for a course, given current lesson progress. */
export function missingPrerequisites(lp: Record<string, LessonProgress>, courseId: string): string[] {
  const course = courseById(courseId)
  if (!course) return []
  return course.prerequisites.filter((pid) => {
    const pre = courseById(pid)
    if (!pre) return false
    const cp = courseProgress(lp, pid)
    return cp.pct < 70
  })
}

/** Spaced repetition: SM-2-inspired, transparent and configurable. Intervals in days. */
export function nextReviewDate(confidence: number, mistakes: number, reviewCount: number, outcome: 'forgot' | 'difficult' | 'partial' | 'understood' | 'easy'): string {
  const base = [1, 3, 7, 14, 30, 60]
  let idx = Math.min(reviewCount, base.length - 1)
  if (outcome === 'forgot') idx = 0
  else if (outcome === 'difficult') idx = Math.max(0, idx - 1)
  else if (outcome === 'easy') idx = Math.min(base.length - 1, idx + 1)
  let days = base[idx]
  if (mistakes >= 3) days = 1
  if (confidence <= 2) days = Math.min(days, 3)
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function fmtMinutes(min: number): string {
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  return `${h}h ${min % 60}m`
}

export function download(filename: string, content: string, mime = 'text/plain'): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function toCSV(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [headers.join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n')
}

export function allCoursesCount(): number {
  return ALL_COURSES.length
}
