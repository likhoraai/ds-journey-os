import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ALL_COURSES, TRACKS } from '../data/curriculum'
import { useStore } from '../lib/store'
import { courseProgress, fmtMinutes, overallProgress } from '../lib/utils'
import { Card, Crumb, SectionTitle, Stat } from '../components/ui'

export default function AnalyticsPage() {
  const s = useStore()
  const ov = overallProgress(s.lessonProgress)

  // Weekly focus: last 7 days from real sessions
  const days: { day: string; minutes: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    const mins = s.focusSessions.filter((f) => f.startedAt.slice(0, 10) === key).reduce((n, f) => n + f.minutes, 0)
    days.push({ day: d.toLocaleDateString('en', { weekday: 'short' }), minutes: mins })
  }
  const totalFocus = s.focusSessions.reduce((n, f) => n + f.minutes, 0)
  const completedTasks = s.tasks.filter((t) => t.status === 'done').length
  const avgAcc = s.quizAttempts.length ? Math.round(s.quizAttempts.reduce((n, a) => n + (a.score / a.total) * 100, 0) / s.quizAttempts.length) : 0

  const byTrack = TRACKS.map((t) => {
    const done = t.courses.reduce((n, c) => n + courseProgress(s.lessonProgress, c.id).done, 0)
    const total = t.courses.reduce((n, c) => n + c.topics.length, 0)
    return { name: `Track ${t.id}`, pct: total ? Math.round((done / total) * 100) : 0 }
  })

  const focusByHour = (() => {
    const buckets = Array.from({ length: 6 }, (_, i) => ({ label: `${i * 4}:00–${i * 4 + 4}:00`, minutes: 0 }))
    for (const f of s.focusSessions) {
      const h = Number(f.startedAt.slice(11, 13))
      buckets[Math.floor(h / 4)].minutes += f.minutes
    }
    return buckets
  })()

  const weakest = [...new Set(s.quizAttempts.flatMap((a) => a.weakTopics))].slice(0, 5)
  const masteredSkills = s.skills.filter((x) => x.level >= 4 && x.evidence.length > 0).length

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Analytics' }]} />
      <SectionTitle title="Analytics — calculated from your real records" sub="Every number below comes from your data. Empty data shows 0, not invented activity." />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total learning hours" value={fmtMinutes(totalFocus)} sub="focus sessions only" />
        <Stat label="Lessons completed" value={`${ov.done}`} sub={`${ov.mastered} mastered with evidence`} />
        <Stat label="Tasks completed" value={`${completedTasks} / ${s.tasks.length}`} sub="all time" />
        <Stat label="Quiz accuracy" value={s.quizAttempts.length ? `${avgAcc}%` : '—'} sub={`${s.quizAttempts.length} attempts`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Focus minutes — last 7 days" />
          {totalFocus === 0 ? <p className="text-sm text-[var(--muted)]">No focus sessions recorded yet. The chart will fill in as you use the Focus Room.</p> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={days}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis /><Tooltip /><Bar dataKey="minutes" fill="#2f54eb" /></BarChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card>
          <SectionTitle title="Progress by track (%)" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byTrack} layout="vertical"><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" domain={[0, 100]} /><YAxis type="category" dataKey="name" width={70} /><Tooltip /><Bar dataKey="pct" fill="#2f54eb" /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SectionTitle title="When do you focus best?" sub="Focus minutes by time of day — from your real sessions." />
          {totalFocus === 0 ? <p className="text-sm text-[var(--muted)]">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={focusByHour}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis /><Tooltip /><Line type="monotone" dataKey="minutes" stroke="#2f54eb" strokeWidth={2} /></LineChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card>
          <SectionTitle title="Course completion mix" />
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={[
                { name: 'Completed courses', value: ALL_COURSES.filter((c) => courseProgress(s.lessonProgress, c.id).pct === 100).length },
                { name: 'In progress', value: ALL_COURSES.filter((c) => { const p = courseProgress(s.lessonProgress, c.id); return p.pct > 0 && p.pct < 100 }).length },
                { name: 'Not started', value: ALL_COURSES.filter((c) => courseProgress(s.lessonProgress, c.id).pct === 0).length },
              ]} dataKey="value" nameKey="name" outerRadius={80} label>
                <Cell fill="#2f54eb" /><Cell fill="#f59e0b" /><Cell fill="#d6d3d1" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card className="mt-4">
        <SectionTitle title="Productivity intelligence" sub="Evidence-based patterns from your history — not generic motivation." />
        <ul className="space-y-1 text-sm">
          <li>• Skills at Advanced/Professional with evidence: <strong>{masteredSkills}</strong> of {s.skills.length}.</li>
          <li>• Weakest topics from assessments: <strong>{weakest.length ? weakest.join(', ') : 'none recorded yet'}</strong>.</li>
          <li>• Practical vs passive: {s.projects.length} projects vs {totalFocus} focus minutes — projects are the practical evidence; focus minutes alone do not raise skills.</li>
          <li>• Most productive time block: <strong>{focusByHour.reduce((a, b) => (b.minutes > a.minutes ? b : a)).label}</strong> ({focusByHour.reduce((a, b) => (b.minutes > a.minutes ? b : a)).minutes} min recorded).</li>
        </ul>
      </Card>
    </div>
  )
}
