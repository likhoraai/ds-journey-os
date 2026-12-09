import { useMemo, useState } from 'react'
import { ALL_COURSES } from '../data/curriculum'
import { useStore } from '../lib/store'
import { courseProgress, fmtMinutes, todayStr } from '../lib/utils'
import { Badge, Btn, Card, Crumb, EmptyState, Field, SectionTitle, inputCls } from '../components/ui'

export default function PlannerPage() {
  const s = useStore()
  const today = todayStr()
  const [date, setDate] = useState(today)
  const [title, setTitle] = useState('')
  const [start, setStart] = useState('06:00')
  const [end, setEnd] = useState('07:00')
  const [kind, setKind] = useState('study')
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDue, setTaskDue] = useState(today)
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium')

  const blocks = useMemo(() => s.planBlocks.filter((b) => b.date === date).sort((a, b) => a.start.localeCompare(b.start)), [s.planBlocks, date])
  const plannedMin = blocks.reduce((n, b) => {
    const [sh, sm] = b.start.split(':').map(Number)
    const [eh, em] = b.end.split(':').map(Number)
    return n + (eh * 60 + em - (sh * 60 + sm))
  }, 0)
  const actualMin = blocks.reduce((n, b) => n + (b.actualMinutes ?? 0), 0)
  const doneBlocks = blocks.filter((b) => b.done).length

  // Intelligent suggestions from real records
  const suggestions = useMemo(() => {
    const out: { label: string; start: string; end: string; kind: string }[] = []
    const overdue = s.tasks.filter((t) => t.dueDate && t.dueDate < today && t.status !== 'done')
    const dueToday = s.tasks.filter((t) => t.dueDate === today && t.status !== 'done')
    const revDue = s.flashcards.filter((f) => f.nextReview <= today)
    const nextCourse = ALL_COURSES.find((c) => { const p = courseProgress(s.lessonProgress, c.id); return p.pct > 0 && p.pct < 100 }) ?? ALL_COURSES[0]
    if (overdue.length) out.push({ label: `Clear overdue: ${overdue[0].title}`, start: '06:00', end: '06:30', kind: 'task' })
    if (nextCourse) out.push({ label: `Study: ${nextCourse.title}`, start: '06:30', end: '07:30', kind: 'study' })
    if (revDue.length) out.push({ label: `Revision: ${revDue.length} card${revDue.length > 1 ? 's' : ''} due`, start: '20:00', end: '20:30', kind: 'revision' })
    if (dueToday.length) out.push({ label: `Task due today: ${dueToday[0].title}`, start: '17:00', end: '18:00', kind: 'task' })
    const pendingAsg = s.assignments.find((a) => a.status === 'pending')
    if (pendingAsg) out.push({ label: `University: ${pendingAsg.title} (due ${pendingAsg.dueDate})`, start: '18:00', end: '19:00', kind: 'university' })
    return out
  }, [s.tasks, s.flashcards, s.lessonProgress, s.assignments, today])

  const applySuggestion = (sg: { label: string; start: string; end: string; kind: string }) => {
    s.addPlanBlock({ date, start: sg.start, end: sg.end, title: sg.label, kind: sg.kind, confirmed: false, done: false })
  }

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Study Planner' }]} />
      <SectionTitle title="Study Planner" sub="University classes, assignments, professional courses, coding, projects, revision and exams — in one day plan. A manually confirmed block is never overwritten." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Field label="Date"><input type="date" className={inputCls + ' w-auto'} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <span className="text-sm text-[var(--muted)]">Planned {fmtMinutes(plannedMin)} · Actual {fmtMinutes(actualMin)} · {doneBlocks}/{blocks.length} blocks done</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <Card className="mb-4">
            <SectionTitle title="Suggested plan for today" sub="Generated from overdue tasks, revision due, next lesson and assignments. Add what you want — nothing is auto-applied." />
            {suggestions.length === 0 ? <p className="text-sm text-[var(--muted)]">Nothing urgent. Add a study block below.</p> : (
              <ul className="space-y-2">
                {suggestions.map((sg, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 rounded-lg border p-2.5 text-sm">
                    <span><strong>{sg.start}–{sg.end}</strong> · {sg.label}</span>
                    <Btn variant="outline" onClick={() => applySuggestion(sg)}>Add</Btn>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <SectionTitle title="Schedule" sub={date === today ? 'Today' : date} />
            {blocks.length === 0 ? <EmptyState title="No blocks yet" body="Add a time block below, or apply a suggestion from the left." /> : (
              <ul className="space-y-2">
                {blocks.map((b) => (
                  <li key={b.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm">
                    <input type="checkbox" checked={b.done} onChange={(e) => s.updatePlanBlock(b.id, { done: e.target.checked })} title="Mark done" />
                    <span className="font-medium">{b.start}–{b.end}</span>
                    <span className={b.done ? 'line-through text-[var(--muted)]' : ''}>{b.title}</span>
                    <Badge tone={b.confirmed ? 'green' : 'neutral'}>{b.confirmed ? 'Confirmed' : 'Draft'}</Badge>
                    <span className="ml-auto flex items-center gap-2">
                      {!b.confirmed ? <button className="text-xs text-[var(--accent)] hover:underline" onClick={() => s.updatePlanBlock(b.id, { confirmed: true })}>Confirm</button> : null}
                      <button className="text-xs text-red-600 hover:underline" onClick={() => s.deletePlanBlock(b.id)}>Delete</button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-4 sm:grid-cols-4">
              <Field label="Start"><input type="time" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} /></Field>
              <Field label="End"><input type="time" className={inputCls} value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
              <Field label="Kind">
                <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value)}>
                  <option value="study">Study</option><option value="university">University</option><option value="coding">Coding</option><option value="project">Project</option><option value="revision">Revision</option><option value="task">Task</option>
                </select>
              </Field>
              <Field label="Title"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Python" /></Field>
            </div>
            <div className="mt-3"><Btn onClick={() => { if (!title.trim()) return; s.addPlanBlock({ date, start, end, title: title.trim(), kind, confirmed: false, done: false }); setTitle('') }}>Add block</Btn></div>
          </Card>
        </div>

        <div>
          <Card>
            <SectionTitle title="Tasks" sub="Quick-add, priorities, due dates. Overdue is detected automatically." />
            <div className="mb-3 flex flex-wrap gap-2">
              <input className={inputCls + ' flex-1 min-w-40'} placeholder="New task…" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && taskTitle.trim()) { s.addTask({ title: taskTitle.trim(), status: 'todo', priority: taskPriority, dueDate: taskDue }); setTaskTitle('') } }} />
              <input type="date" className={inputCls + ' w-auto'} value={taskDue} onChange={(e) => setTaskDue(e.target.value)} />
              <select className={inputCls + ' w-auto'} value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as typeof taskPriority)}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
              </select>
              <Btn onClick={() => { if (!taskTitle.trim()) return; s.addTask({ title: taskTitle.trim(), status: 'todo', priority: taskPriority, dueDate: taskDue }); setTaskTitle('') }}>Add</Btn>
            </div>
            {s.tasks.length === 0 ? <EmptyState title="No tasks yet" body="Add your first task above. Tasks due today and overdue tasks appear on the Dashboard." /> : (
              <ul className="space-y-2">
                {[...s.tasks].sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999')).map((t) => {
                  const isOverdue = t.dueDate && t.dueDate < today && t.status !== 'done'
                  return (
                    <li key={t.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm">
                      <input type="checkbox" checked={t.status === 'done'} onChange={(e) => s.updateTask(t.id, { status: e.target.checked ? 'done' : 'todo' })} />
                      <span className={t.status === 'done' ? 'line-through text-[var(--muted)]' : ''}>{t.title}</span>
                      <Badge tone={t.priority === 'urgent' ? 'red' : t.priority === 'high' ? 'amber' : 'neutral'}>{t.priority}</Badge>
                      {t.dueDate ? <span className="text-xs text-[var(--muted)]">due {t.dueDate}</span> : null}
                      {isOverdue ? <Badge tone="red">Overdue</Badge> : null}
                      <button className="ml-auto text-xs text-red-600 hover:underline" onClick={() => s.deleteTask(t.id)}>Delete</button>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
