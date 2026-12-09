import { useState } from 'react'
import { CAREER_ROLES, CAREER_TIMELINE } from '../data/curriculum'
import { useStore } from '../lib/store'
import { Badge, Btn, Card, Crumb, Field, SectionTitle, inputCls } from '../components/ui'

const STATUSES = ['interested', 'applied', 'assessment', 'interview', 'rejected', 'offer', 'accepted'] as const

export default function CareerPage() {
  const s = useStore()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('Data Analyst')
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('interested')

  const now = new Date()
  const jobDate = new Date(s.settings.targetJobYear, 0, 1)
  const seniorDate = new Date(s.settings.targetSeniorYear, 0, 1)
  const daysToJob = Math.max(0, Math.ceil((jobDate.getTime() - now.getTime()) / 86400000))
  const daysToSenior = Math.max(0, Math.ceil((seniorDate.getTime() - now.getTime()) / 86400000))
  const portfolio = s.projects.filter((p) => p.status === 'completed')

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Career Center' }]} />
      <SectionTitle title="Career Center" sub="Job-ready by 2030. Senior AI Engineer by 2035. These are goals — readiness is measured by evidence, not by course completion." />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card><p className="text-xs text-[var(--muted)]">Days to {s.settings.targetJobYear} target</p><p className="text-2xl font-semibold">{daysToJob}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Days to {s.settings.targetSeniorYear} target</p><p className="text-2xl font-semibold">{daysToSenior}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Applications</p><p className="text-2xl font-semibold">{s.applications.length}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Completed portfolio projects</p><p className="text-2xl font-semibold">{portfolio.length}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <Card className="mb-4">
            <SectionTitle title="Career timeline" />
            <ol className="space-y-3">
              {CAREER_TIMELINE.map((t) => (
                <li key={t.period} className="flex gap-3 text-sm">
                  <Badge tone="blue">{t.period}</Badge>
                  <span><strong>{t.title}</strong><br /><span className="text-[var(--muted)]">{t.items.join(' · ')}</span></span>
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <SectionTitle title="Readiness by role" sub="Computed from your Skill Matrix levels (Intermediate+ counts)." />
            <ul className="space-y-2">
              {CAREER_ROLES.map((r) => {
                const matched = r.requiredSkills.filter((req) => s.skills.some((sk) => sk.name === req && sk.level >= 3))
                const pct = Math.round((matched.length / r.requiredSkills.length) * 100)
                return (
                  <li key={r.role} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-center justify-between"><strong>{r.role}</strong><Badge tone={pct >= 80 ? 'green' : 'neutral'}>{pct}%</Badge></div>
                    <p className="mt-1 text-[var(--muted)]">{r.readinessNote}</p>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 text-xs text-[var(--muted)]">Senior AI Engineer readiness is capped by professional experience: even 100% skill coverage does not claim seniority without real work experience.</p>
          </Card>
        </div>

        <div>
          <Card className="mb-4">
            <SectionTitle title="Job & internship applications" />
            <div className="mb-3 grid grid-cols-2 gap-2">
              <Field label="Company"><input className={inputCls} value={company} onChange={(e) => setCompany(e.target.value)} /></Field>
              <Field label="Role">
                <select className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}>
                  {CAREER_ROLES.map((r) => <option key={r.role} value={r.role}>{r.role}</option>)}
                  <option value="Internship">Internship</option>
                </select>
              </Field>
              <Field label="Status">
                <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                  {STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </Field>
              <div className="flex items-end"><Btn onClick={() => { if (!company.trim()) return; s.addApplication({ company: company.trim(), role, status, appliedDate: new Date().toISOString().slice(0, 10) }); setCompany('') }}>Add</Btn></div>
            </div>
            {s.applications.length === 0 ? <p className="text-sm text-[var(--muted)]">No applications yet. Add internships and jobs as you apply — the funnel is tracked here.</p> : (
              <ul className="space-y-2">
                {s.applications.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                    <span><strong>{a.company}</strong> · {a.role}<span className="block text-xs text-[var(--muted)]">Applied {a.appliedDate}</span></span>
                    <select className="rounded border bg-[var(--surface)] px-2 py-1 text-xs" value={a.status} onChange={(e) => s.updateApplication(a.id, { status: e.target.value as typeof status })}>
                      {STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <SectionTitle title="Portfolio" sub="Completed projects with live links and documentation." />
            {portfolio.length === 0 ? <p className="text-sm text-[var(--muted)]">No completed projects yet. Finish a project in the Projects page — completed projects with a quality checklist appear here automatically.</p> : (
              <ul className="space-y-2">
                {portfolio.map((p) => (
                  <li key={p.id} className="rounded-lg border p-3 text-sm">
                    <strong>{p.name}</strong> · {p.category}
                    <span className="block text-[var(--muted)]">{p.problem}</span>
                    {p.liveUrl ? <a href={p.liveUrl} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline">Live demo →</a> : null}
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
