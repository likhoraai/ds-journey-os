import { useState } from 'react'
import { ALL_COURSES } from '../data/curriculum'
import { useStore } from '../lib/store'
import { Badge, Btn, Card, Crumb, EmptyState, Field, SectionTitle, inputCls } from '../components/ui'

export default function AssessmentsPage() {
  const s = useStore()
  const [title, setTitle] = useState('')
  const [courseId, setCourseId] = useState('')
  const [score, setScore] = useState('')
  const [total, setTotal] = useState('10')
  const [weak, setWeak] = useState('')

  const attempts = s.quizAttempts
  const avg = attempts.length ? Math.round(attempts.reduce((n, a) => n + (a.score / a.total) * 100, 0) / attempts.length) : 0
  const weakTopics = [...new Set(attempts.flatMap((a) => a.weakTopics))]

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Assessments' }]} />
      <SectionTitle title="Assessments & Practice" sub="Record quiz and assessment attempts honestly. Accuracy is computed from your attempts — never invented." />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Card><p className="text-xs text-[var(--muted)]">Attempts</p><p className="text-2xl font-semibold">{attempts.length}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Average accuracy</p><p className="text-2xl font-semibold">{attempts.length ? `${avg}%` : '—'}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Weak topics found</p><p className="text-2xl font-semibold">{weakTopics.length}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Record an attempt" />
          <div className="space-y-2">
            <Field label="Quiz / assessment title"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. SQL window functions quiz" /></Field>
            <Field label="Course"><select className={inputCls} value={courseId} onChange={(e) => setCourseId(e.target.value)}><option value="">—</option>{ALL_COURSES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Score (correct)"><input type="number" className={inputCls} value={score} onChange={(e) => setScore(e.target.value)} /></Field>
              <Field label="Total questions"><input type="number" className={inputCls} value={total} onChange={(e) => setTotal(e.target.value)} /></Field>
            </div>
            <Field label="Weak topics (comma separated)"><input className={inputCls} value={weak} onChange={(e) => setWeak(e.target.value)} placeholder="e.g. RANK vs DENSE_RANK" /></Field>
            <Btn onClick={() => {
              const sc = Number(score), tot = Number(total)
              if (!title.trim() || !tot || sc < 0 || sc > tot) return
              s.addQuizAttempt({ quizTitle: title.trim(), courseId: courseId || undefined, score: sc, total: tot, date: new Date().toISOString().slice(0, 10), weakTopics: weak.split(',').map((t) => t.trim()).filter(Boolean) })
              setTitle(''); setScore(''); setWeak('')
            }}>Record attempt</Btn>
          </div>
          <p className="mt-3 text-xs text-[var(--muted)]">Weak topics from attempts feed the Revision Center and the AI Assistant's recommendations. Question banks: add questions as flashcards in Revision, or as quiz attempts here.</p>
        </Card>
        <Card>
          <SectionTitle title="Attempt history" />
          {attempts.length === 0 ? <EmptyState title="No attempts yet" body="Record your first quiz attempt. Accuracy and weak-topic charts appear once you have real data." /> : (
            <ul className="space-y-2">
              {attempts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                  <span>
                    <span className="font-medium">{a.quizTitle}</span>
                    <span className="block text-xs text-[var(--muted)]">{a.date}{a.weakTopics.length ? ` · weak: ${a.weakTopics.join(', ')}` : ''}</span>
                  </span>
                  <Badge tone={a.score / a.total >= 0.8 ? 'green' : a.score / a.total >= 0.5 ? 'blue' : 'red'}>{a.score}/{a.total} · {Math.round((a.score / a.total) * 100)}%</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
