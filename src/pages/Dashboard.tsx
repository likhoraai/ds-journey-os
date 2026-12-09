import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CheckCircle2, Flame, Target, Timer } from 'lucide-react'
import { ALL_COURSES, CAREER_TIMELINE, PRIORITIES, TOTAL_COURSES, TOTAL_LESSONS } from '../data/curriculum'
import { useStore } from '../lib/store'
import { courseProgress, fmtMinutes, overallProgress, todayStr } from '../lib/utils'
import { Badge, Btn, Card, ProgressBar, SectionTitle, Stat } from '../components/ui'

export default function Dashboard() {
  const s = useStore()
  const ov = overallProgress(s.lessonProgress)
  const today = todayStr()
  const dueToday = s.tasks.filter((t) => t.dueDate === today && t.status !== 'done').length
  const overdue = s.tasks.filter((t) => t.dueDate && t.dueDate < today && t.status !== 'done').length
  const revisionDue = s.flashcards.filter((f) => f.nextReview <= today).length
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)
  const weekFocus = s.focusSessions.filter((f) => new Date(f.startedAt) >= weekStart).reduce((n, f) => n + f.minutes, 0)
  const focusDays = new Set(s.focusSessions.map((f) => f.startedAt.slice(0, 10))).size
  const activeProjects = s.projects.filter((p) => p.status !== 'completed').length
  const completedCourses = ALL_COURSES.filter((c) => courseProgress(s.lessonProgress, c.id).pct === 100).length
  const inProgress = ALL_COURSES.filter((c) => { const p = courseProgress(s.lessonProgress, c.id); return p.pct > 0 && p.pct < 100 }).slice(0, 3)
  const nextCourse = inProgress[0] ?? ALL_COURSES.find((c) => c.priority === 1)
  const nextLesson = nextCourse ? nextCourse.topics.find((t) => { const p = s.lessonProgress[`${nextCourse.id}::${t}`]; return !p || p.status === 'not-started' }) ?? nextCourse.topics[0] : undefined

  const recommendations: string[] = []
  if (overdue > 0) recommendations.push(`${overdue} overdue task${overdue > 1 ? 's' : ''} — clear the oldest one first.`)
  if (revisionDue > 0) recommendations.push(`${revisionDue} flashcard${revisionDue > 1 ? 's' : ''} due for revision today.`)
  if (nextLesson && nextCourse) recommendations.push(`Continue ${nextCourse.title}: “${nextLesson}”.`)
  if (s.assignments.some((a) => a.status === 'pending')) recommendations.push('A university assignment is pending — check My Degree.')
  if (recommendations.length === 0) recommendations.push('No overdue work. Start with your Priority 1 block: CS foundations.')

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold">Good to see you, Rabindra</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Data Science is your foundation. AI Engineering is your specialization. Job-ready by {s.settings.targetJobYear}, Senior AI Engineer by {s.settings.targetSeniorYear} — dates are goals, not guarantees.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Lessons done" value={`${ov.done} / ${TOTAL_LESSONS}`} sub={`${ov.mastered} mastered (evidence-verified)`} />
        <Stat label="Courses" value={`${completedCourses} / ${TOTAL_COURSES}`} sub={`${inProgress.length} in progress`} />
        <Stat label="Focus this week" value={fmtMinutes(weekFocus)} sub={`${focusDays} active day${focusDays === 1 ? '' : 's'} · target ${fmtMinutes(s.settings.dailyTargetMinutes)}/day`} />
        <Stat label="Due today" value={String(dueToday)} sub={`${overdue} overdue · ${revisionDue} revisions due`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="mb-4">
            <SectionTitle title="Continue learning" sub="Your next incomplete lesson, by priority order." />
            {nextCourse && nextLesson ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{nextCourse.title}</p>
                  <p className="text-sm text-[var(--muted)]">Next: {nextLesson}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge tone="blue">Priority P{nextCourse.priority}</Badge>
                    <Badge>Track {nextCourse.track}</Badge>
                    <span className="text-xs text-[var(--muted)]">{courseProgress(s.lessonProgress, nextCourse.id).pct}% complete</span>
                  </div>
                </div>
                <Link to={`/courses/${nextCourse.id}`}><Btn>Open course <ArrowRight size={15} /></Btn></Link>
              </div>
            ) : (
              <p className="text-sm text-[var(--muted)]">No course started yet. Start with Track A — Programming Fundamentals.</p>
            )}
            <div className="mt-4"><ProgressBar value={ov.pct} /><p className="mt-1 text-xs text-[var(--muted)]">Overall curriculum: {ov.pct}% of lessons completed · {ov.mastered} mastered with full evidence</p></div>
          </Card>

          <Card className="mb-4">
            <SectionTitle title="Today's recommendations" sub="Based on your real records — overdue work, revision due, and priorities." />
            <ul className="space-y-2">
              {recommendations.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />{r}</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/planner"><Btn variant="outline"><CalendarDays size={15} /> Plan today</Btn></Link>
              <Link to="/focus"><Btn variant="outline"><Timer size={15} /> Start focus</Btn></Link>
              <Link to="/revision"><Btn variant="outline"><Flame size={15} /> Revision queue</Btn></Link>
            </div>
          </Card>

          <Card>
            <SectionTitle title="Learning priority engine" sub="P1 first. The system adapts to your calendar and actual progress." />
            <ol className="space-y-2">
              {PRIORITIES.map((p) => (
                <li key={p.level} className="flex items-start gap-3 text-sm">
                  <Badge tone={p.level <= 2 ? 'blue' : 'neutral'}>P{p.level}</Badge>
                  <span><strong>{p.name}</strong> — <span className="text-[var(--muted)]">{p.description}</span></span>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div>
          <Card className="mb-4">
            <SectionTitle title="Today" sub={`${today} · ${s.settings.dailyTargetMinutes} min target`} />
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between"><span>Tasks due today</span><strong>{dueToday}</strong></li>
              <li className="flex justify-between"><span>Overdue tasks</span><strong className={overdue ? 'text-red-600' : ''}>{overdue}</strong></li>
              <li className="flex justify-between"><span>Revision due</span><strong>{revisionDue}</strong></li>
              <li className="flex justify-between"><span>Active projects</span><strong>{activeProjects}</strong></li>
              <li className="flex justify-between"><span>Focus days (all time)</span><strong>{focusDays}</strong></li>
            </ul>
            <Link to="/planner" className="mt-3 inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline">Open Study Planner <ArrowRight size={14} /></Link>
          </Card>

          <Card>
            <SectionTitle title="Career timeline" sub="Goals, not guarantees." />
            <ol className="space-y-3">
              {CAREER_TIMELINE.map((t) => (
                <li key={t.period} className="flex gap-3 text-sm">
                  <Target size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                  <span><strong>{t.period} — {t.title}</strong><br /><span className="text-[var(--muted)]">{t.items[0]}</span></span>
                </li>
              ))}
            </ol>
            <Link to="/career" className="mt-3 inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline">Career Center <ArrowRight size={14} /></Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
