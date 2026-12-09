import { useEffect, useRef, useState } from 'react'
import { ALL_COURSES } from '../data/curriculum'
import { useStore } from '../lib/store'
import { fmtMinutes } from '../lib/utils'
import { Badge, Btn, Card, Crumb, Field, SectionTitle, inputCls } from '../components/ui'

const PRESETS = [
  { label: 'Pomodoro 25/5', work: 25, breakMin: 5 },
  { label: 'Deep work 50/10', work: 50, breakMin: 10 },
  { label: 'Deep work 90/15', work: 90, breakMin: 15 },
]

export default function FocusPage() {
  const s = useStore()
  const [preset, setPreset] = useState(0)
  const [customMin, setCustomMin] = useState(45)
  const [useCustom, setUseCustom] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(PRESETS[0].work * 60)
  const [running, setRunning] = useState(false)
  const [onBreak, setOnBreak] = useState(false)
  const [courseId, setCourseId] = useState('')
  const [objective, setObjective] = useState('')
  const [note, setNote] = useState('')
  const [distraction, setDistraction] = useState('')
  const [distractions, setDistractions] = useState<string[]>([])
  const [report, setReport] = useState<{ completed: string; understood: string; difficult: string; next: string } | null>(null)
  const [repCompleted, setRepCompleted] = useState('')
  const [repUnderstood, setRepUnderstood] = useState('')
  const [repDifficult, setRepDifficult] = useState('')
  const [repNext, setRepNext] = useState('')
  const startedAt = useRef<string | null>(null)
  const focusedSeconds = useRef(0)

  const workMin = useCustom ? customMin : PRESETS[preset].work

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setSecondsLeft((v) => {
        if (v <= 1) {
          setRunning(false)
          return 0
        }
        return v - 1
      })
      if (!onBreak) focusedSeconds.current += 1
    }, 1000)
    return () => clearInterval(t)
  }, [running, onBreak])

  const start = () => {
    if (secondsLeft <= 0 || !running) setSecondsLeft(workMin * 60)
    startedAt.current = new Date().toISOString()
    focusedSeconds.current = 0
    setOnBreak(false)
    setRunning(true)
  }
  const stop = () => {
    setRunning(false)
    const minutes = Math.round(focusedSeconds.current / 60)
    if (minutes > 0 && startedAt.current) {
      s.addFocusSession({ startedAt: startedAt.current, minutes, courseId: courseId || undefined, objective: objective || undefined, notes: note || undefined, distractions })
    }
    setReport({ completed: '', understood: '', difficult: '', next: '' })
    setRepCompleted(''); setRepUnderstood(''); setRepDifficult(''); setRepNext('')
    setSecondsLeft(workMin * 60)
  }
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const todayFocus = s.focusSessions.filter((f) => f.startedAt.slice(0, 10) === new Date().toISOString().slice(0, 10)).reduce((n, f) => n + f.minutes, 0)

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Focus Room' }]} />
      <SectionTitle title="Focus Room" sub="Distraction-free timer. Paused time is never counted as focused time — only seconds while the timer runs." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="text-center">
          <div className="mb-2 flex flex-wrap justify-center gap-2">
            {PRESETS.map((p, i) => (
              <button key={p.label} onClick={() => { setPreset(i); setUseCustom(false); setSecondsLeft(p.work * 60); setRunning(false) }} className={`rounded-lg border px-3 py-1.5 text-sm ${!useCustom && preset === i ? 'bg-[var(--accent)] text-white' : ''}`}>{p.label}</button>
            ))}
            <button onClick={() => setUseCustom(true)} className={`rounded-lg border px-3 py-1.5 text-sm ${useCustom ? 'bg-[var(--accent)] text-white' : ''}`}>Custom</button>
          </div>
          {useCustom ? (
            <div className="mx-auto mb-3 max-w-40"><Field label="Custom minutes"><input type="number" className={inputCls} value={customMin} onChange={(e) => { setCustomMin(Number(e.target.value)); setSecondsLeft(Number(e.target.value) * 60) }} /></Field></div>
          ) : null}
          <p className="text-6xl font-bold tabular-nums">{mm}:{ss}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{onBreak ? 'Break' : 'Focus'} · {workMin} min session {objective ? `· ${objective}` : ''}</p>
          <div className="mt-4 flex justify-center gap-2">
            {!running ? <Btn onClick={start}>Start</Btn> : <Btn onClick={() => setRunning(false)}>Pause</Btn>}
            <Btn variant="outline" onClick={stop}>Stop & save session</Btn>
            <Btn variant="ghost" onClick={() => { setOnBreak(!onBreak); setSecondsLeft((onBreak ? workMin : PRESETS[preset].breakMin) * 60) }}>{onBreak ? 'Back to focus' : 'Take a break'}</Btn>
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">Today: {fmtMinutes(todayFocus)} focused · Daily target {fmtMinutes(s.settings.dailyTargetMinutes)}</p>
          <div className="mx-auto mt-4 grid max-w-md gap-2 text-left">
            <Field label="Current learning objective"><input className={inputCls} value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="e.g. Finish Pandas groupby" /></Field>
            <Field label="Course"><select className={inputCls} value={courseId} onChange={(e) => setCourseId(e.target.value)}><option value="">—</option>{ALL_COURSES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
            <Field label="Session notes"><textarea className={inputCls} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Quick notes during the session…" /></Field>
          </div>
          <div className="mx-auto mt-3 max-w-md text-left">
            <p className="mb-1 text-xs font-medium text-[var(--muted)]">Distraction log — record what interrupted you</p>
            <div className="flex gap-2">
              <input className={inputCls} value={distraction} onChange={(e) => setDistraction(e.target.value)} placeholder="e.g. Phone notification" onKeyDown={(e) => { if (e.key === 'Enter' && distraction.trim()) { setDistractions((d) => [...d, distraction.trim()]); setDistraction('') } }} />
              <Btn variant="outline" onClick={() => { if (distraction.trim()) { setDistractions((d) => [...d, distraction.trim()]); setDistraction('') } }}>Log</Btn>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">{distractions.map((d, i) => <Badge key={i}>{d}</Badge>)}</div>
          </div>
        </Card>

        <div>
          {report ? (
            <Card className="mb-4">
              <SectionTitle title="Session completion report" sub="Answer briefly — this becomes the session record." />
              <div className="space-y-2">
                <Field label="What did I complete?"><input className={inputCls} value={repCompleted} onChange={(e) => setRepCompleted(e.target.value)} /></Field>
                <Field label="What did I understand?"><input className={inputCls} value={repUnderstood} onChange={(e) => setRepUnderstood(e.target.value)} /></Field>
                <Field label="What was difficult?"><input className={inputCls} value={repDifficult} onChange={(e) => setRepDifficult(e.target.value)} /></Field>
                <Field label="What should I do next?"><input className={inputCls} value={repNext} onChange={(e) => setRepNext(e.target.value)} /></Field>
                <Btn onClick={() => setReport({ completed: repCompleted, understood: repUnderstood, difficult: repDifficult, next: repNext })}>Save report</Btn>
                {report.completed ? <p className="text-sm text-emerald-600">Report saved with this session. Next: {report.next || '—'}</p> : null}
              </div>
            </Card>
          ) : null}
          <Card>
            <SectionTitle title="Focus history" sub="Real sessions only — no invented hours." />
            {s.focusSessions.length === 0 ? <p className="text-sm text-[var(--muted)]">No focus sessions yet. Start the timer above.</p> : (
              <ul className="space-y-2">
                {s.focusSessions.slice(0, 10).map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-2 rounded-lg border p-2.5 text-sm">
                    <span>{f.startedAt.slice(0, 10)} · {f.objective ?? 'Focus session'}{f.distractions?.length ? ` · ${f.distractions.length} distraction${f.distractions.length > 1 ? 's' : ''}` : ''}</span>
                    <strong>{fmtMinutes(f.minutes)}</strong>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
