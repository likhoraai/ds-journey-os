import { useState } from 'react'
import { CAREER_ROLES, SKILL_CATEGORIES } from '../data/curriculum'
import { useStore } from '../lib/store'
import { Badge, Card, Crumb, Field, SectionTitle, inputCls } from '../components/ui'

const LEVELS = ['Beginner', 'Basic', 'Intermediate', 'Advanced', 'Professional']

export default function SkillsPage() {
  const s = useStore()
  const [filter, setFilter] = useState('all')
  const [evidenceInput, setEvidenceInput] = useState<Record<string, string>>({})

  const list = s.skills.filter((x) => filter === 'all' || x.category === filter)
  const advanced = s.skills.filter((x) => x.level >= 4)

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Skill Matrix' }]} />
      <SectionTitle title="Skill Matrix — evidence-based" sub="Levels: 1 Beginner, 2 Basic, 3 Intermediate, 4 Advanced, 5 Professional. Advanced and Professional REQUIRE evidence — a completed course alone never raises a skill." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className={inputCls + ' w-auto'} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All categories</option>
          {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <span className="text-sm text-[var(--muted)]">{advanced.length} skill{advanced.length === 1 ? '' : 's'} at Advanced/Professional (evidence-backed)</span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((skill) => {
          const needsEvidence = skill.level >= 4 && skill.evidence.length === 0
          return (
            <Card key={skill.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{skill.name}</h3>
                  <p className="text-xs text-[var(--muted)]">{skill.category}</p>
                </div>
                <Badge tone={skill.level >= 4 ? 'green' : skill.level >= 3 ? 'blue' : 'neutral'}>{LEVELS[skill.level - 1]}</Badge>
              </div>
              <div className="mt-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      if (n >= 4 && skill.evidence.length === 0) { alert('Evidence required: add at least one piece of evidence (project, assessment, challenge, deployed app, research) before marking Advanced or Professional.'); return }
                      s.updateSkill(skill.id, { level: n })
                    }}
                    className={`h-2 flex-1 rounded-full ${n <= skill.level ? 'bg-[var(--accent)]' : 'bg-[var(--surface-muted)]'}`}
                    title={`Level ${n} — ${LEVELS[n - 1]}`}
                  />
                ))}
              </div>
              <div className="mt-3">
                <Field label="Confidence (1–5)">
                  <input type="range" min={1} max={5} value={skill.confidence} onChange={(e) => s.updateSkill(skill.id, { confidence: Number(e.target.value) })} className="w-full" />
                </Field>
              </div>
              <div className="mt-2">
                <p className="text-xs font-medium text-[var(--muted)]">Evidence ({skill.evidence.length})</p>
                {skill.evidence.length === 0 ? <p className="text-xs text-[var(--muted)]">No evidence yet — link a project, assessment or deployed app.</p> : (
                  <ul className="mt-1 space-y-1">
                    {skill.evidence.map((ev, i) => <li key={i} className="flex items-center justify-between gap-2 text-xs"><span>• {ev}</span><button className="text-red-600 hover:underline" onClick={() => s.updateSkill(skill.id, { evidence: skill.evidence.filter((_, j) => j !== i) })}>Remove</button></li>)}
                  </ul>
                )}
                <div className="mt-2 flex gap-2">
                  <input className={inputCls} placeholder="e.g. House Price Prediction project" value={evidenceInput[skill.id] ?? ''} onChange={(e) => setEvidenceInput((p) => ({ ...p, [skill.id]: e.target.value }))} />
                  <button className="shrink-0 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm text-white" onClick={() => { const v = (evidenceInput[skill.id] ?? '').trim(); if (!v) return; s.updateSkill(skill.id, { evidence: [...skill.evidence, v] }); setEvidenceInput((p) => ({ ...p, [skill.id]: '' })) }}>Add</button>
                </div>
                {needsEvidence ? <p className="mt-2 rounded bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">This skill is marked {LEVELS[skill.level - 1]} but has no evidence. Add evidence or lower the level — the matrix must stay honest.</p> : null}
              </div>
              <Field label="Next action">
                <input className={inputCls} value={skill.nextAction ?? ''} placeholder="e.g. Build a RAG app" onChange={(e) => s.updateSkill(skill.id, { nextAction: e.target.value })} />
              </Field>
            </Card>
          )
        })}
      </div>

      <Card className="mt-6">
        <SectionTitle title="Career readiness — learning progress vs professional experience" sub="Readiness here is a checklist, not a job title. Senior roles require real professional experience — never courses alone." />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CAREER_ROLES.map((r) => {
            const matched = r.requiredSkills.filter((req) => s.skills.some((sk) => sk.name === req && sk.level >= 3))
            const pct = Math.round((matched.length / r.requiredSkills.length) * 100)
            return (
              <div key={r.role} className="rounded-lg border p-3">
                <div className="flex items-center justify-between"><h4 className="font-semibold">{r.role}</h4><Badge tone={pct >= 80 ? 'green' : pct >= 40 ? 'blue' : 'neutral'}>{pct}%</Badge></div>
                <p className="mt-1 text-sm text-[var(--muted)]">{r.readinessNote}</p>
                <p className="mt-2 text-xs text-[var(--muted)]">Skills at Intermediate+: {matched.join(', ') || 'none yet'}</p>
                <p className="text-xs text-[var(--muted)]">Missing: {r.requiredSkills.filter((req) => !matched.includes(req)).join(', ') || 'none'}</p>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
