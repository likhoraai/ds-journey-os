import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { PROJECT_TEMPLATES } from '../data/curriculum'
import { useStore } from '../lib/store'
import { Badge, Btn, Card, Crumb, EmptyState, Field, SectionTitle, inputCls } from '../components/ui'

const STAGES = ['idea', 'research', 'data', 'development', 'testing', 'deployment', 'documentation', 'completed'] as const
const CHECKLIST = ['Problem definition', 'Dataset provenance', 'Data cleaning', 'Baseline', 'Methodology', 'Validation', 'Error analysis', 'Documentation', 'Reproducibility', 'Deployment', 'Limitations']

export default function ProjectsPage() {
  const s = useStore()
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Data Analysis')
  const [problem, setProblem] = useState('')
  const [stack, setStack] = useState('')
  const [templateId, setTemplateId] = useState('')

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Projects' }]} />
      <SectionTitle title="Projects — skill evidence, not just portfolio entries" sub="Every project is evidence for the Skill Matrix. A project only counts when its quality checklist is genuinely done." />

      <Card className="mb-4">
        <SectionTitle title="Start from a course project template" sub="These are the brief's project-based learning examples." />
        <div className="flex flex-wrap gap-2">
          {PROJECT_TEMPLATES.map((t, i) => (
            <button key={i} onClick={() => { setName(t.name); setProblem(t.problem); setStack(t.stack); setTemplateId(String(i)) }} className={`rounded-lg border px-3 py-2 text-left text-sm ${templateId === String(i) ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'hover:border-[var(--accent)]'}`}>
              <span className="block font-medium">{t.name}</span>
              <span className="text-xs text-[var(--muted)]">{t.stack}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Field label="Project name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Category">
            <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
              {['Data Analysis', 'Machine Learning', 'Deep Learning', 'NLP', 'GenAI', 'Dashboard', 'Data Engineering', 'Research'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Problem statement"><input className={inputCls} value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="What problem does this solve?" /></Field>
          <Field label="Tech stack"><input className={inputCls} value={stack} onChange={(e) => setStack(e.target.value)} placeholder="e.g. Python, FastAPI, Docker" /></Field>
        </div>
        <div className="mt-3">
          <Btn onClick={() => { if (!name.trim()) return; s.addProject({ name: name.trim(), category, problem: problem.trim(), objectives: '', stack: stack.trim(), status: 'idea', checklist: {} }); setName(''); setProblem(''); setStack(''); setTemplateId('') }}>Create project</Btn>
        </div>
      </Card>

      {s.projects.length === 0 ? (
        <EmptyState title="No projects yet" body="Create your first project from a template above. Projects become evidence in the Skill Matrix and the portfolio." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {s.projects.map((p) => {
            const done = CHECKLIST.filter((c) => p.checklist[c]).length
            const score = Math.round((done / CHECKLIST.length) * 100)
            return (
              <Card key={p.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{p.name}</h3>
                    <p className="text-xs text-[var(--muted)]">{p.category} · {p.stack || 'no stack listed'}</p>
                  </div>
                  <Badge tone={p.status === 'completed' ? 'green' : 'blue'}>{p.status}</Badge>
                </div>
                {p.problem ? <p className="mt-2 text-sm text-[var(--muted)]">{p.problem}</p> : null}
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-[var(--muted)]"><span>Quality checklist</span><span>{done}/{CHECKLIST.length} · score {score}%</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div className="h-full bg-[var(--accent)]" style={{ width: `${score}%` }} /></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CHECKLIST.map((c) => (
                    <label key={c} className="flex cursor-pointer items-center gap-1 rounded-full border px-2 py-1 text-xs">
                      <input type="checkbox" checked={!!p.checklist[c]} onChange={(e) => s.updateProject(p.id, { checklist: { ...p.checklist, [c]: e.target.checked } })} />
                      {c}
                    </label>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Field label="Stage">
                    <select className={inputCls} value={p.status} onChange={(e) => s.updateProject(p.id, { status: e.target.value as typeof p.status })}>
                      {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </Field>
                  <Field label="GitHub URL"><input className={inputCls} value={p.github ?? ''} placeholder="https://github.com/…" onChange={(e) => s.updateProject(p.id, { github: e.target.value })} /></Field>
                  <Field label="Live URL"><input className={inputCls} value={p.liveUrl ?? ''} placeholder="https://…" onChange={(e) => s.updateProject(p.id, { liveUrl: e.target.value })} /></Field>
                  <Field label="Final reflection"><input className={inputCls} value={p.reflection ?? ''} placeholder="What did you learn?" onChange={(e) => s.updateProject(p.id, { reflection: e.target.value })} /></Field>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  {p.github ? <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline"><ExternalLink size={14} /> GitHub</a> : null}
                  {p.liveUrl ? <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline"><ExternalLink size={14} /> Live</a> : null}
                  <button className="ml-auto text-xs text-red-600 hover:underline" onClick={() => s.deleteProject(p.id)}>Delete</button>
                </div>
                <p className="mt-2 text-xs text-[var(--muted)]">Review scorecard: reproducibility, methodology, engineering, results, communication — the checklist above is the scorecard. Score {score}% is computed from ticked items only.</p>
              </Card>
            )
          })}
        </div>
      )}
      <p className="mt-4 text-sm text-[var(--muted)]">Portfolio: completed projects with a live link and documentation appear in the Career Center portfolio section. <Link to="/career" className="text-[var(--accent)] hover:underline">Open Career Center →</Link></p>
    </div>
  )
}
