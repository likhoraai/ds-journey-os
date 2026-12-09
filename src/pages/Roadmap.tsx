import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DEPENDENCY_CHAINS, TRACKS, courseById } from '../data/curriculum'
import { useStore } from '../lib/store'
import { courseProgress, missingPrerequisites } from '../lib/utils'
import { Badge, Card, Crumb, ProgressBar, SectionTitle } from '../components/ui'

export default function RoadmapPage() {
  const s = useStore()
  const [selected, setSelected] = useState<string | null>(null)
  const selectedCourse = selected ? courseById(selected) : undefined

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Learning Roadmap' }]} />
      <SectionTitle title="Learning Roadmap & Dependencies" sub="Click any node to see its detail. Red = missing prerequisites below 70%." />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {DEPENDENCY_CHAINS.map((chain) => (
            <Card key={chain.name} className="mb-4">
              <h3 className="mb-3 font-semibold">{chain.name}</h3>
              <div className="flex flex-wrap items-center gap-2">
                {chain.chain.map((id, i) => {
                  const c = courseById(id)
                  if (!c) return null
                  const p = courseProgress(s.lessonProgress, id)
                  const blocked = missingPrerequisites(s.lessonProgress, id).length > 0
                  return (
                    <span key={id} className="flex items-center gap-2">
                      {i > 0 ? <span className="text-[var(--muted)]">→</span> : null}
                      <button
                        onClick={() => setSelected(id)}
                        className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${selected === id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'bg-[var(--surface)] hover:border-[var(--accent)]'} ${blocked ? 'border-red-300' : ''}`}
                      >
                        <span className="block font-medium">{c.title}</span>
                        <span className="text-xs text-[var(--muted)]">{p.pct}% · {p.done}/{p.total} lessons{blocked ? ' · ⚠ prereq gap' : ''}</span>
                      </button>
                    </span>
                  )
                })}
              </div>
            </Card>
          ))}

          <Card>
            <SectionTitle title="What unlocks what" sub="A course unlocks when its prerequisites are at least 70% complete." />
            <ul className="space-y-2 text-sm">
              {TRACKS.flatMap((t) => t.courses).filter((c) => c.prerequisites.length > 0).slice(0, 12).map((c) => {
                const missing = missingPrerequisites(s.lessonProgress, c.id)
                return (
                  <li key={c.id} className="flex flex-wrap items-center gap-2">
                    <Link to={`/courses/${c.id}`} className="font-medium text-[var(--accent)] hover:underline">{c.title}</Link>
                    <span className="text-[var(--muted)]">needs {c.prerequisites.map((id) => courseById(id)?.title ?? id).join(' + ')}</span>
                    {missing.length === 0 ? <Badge tone="green">Unlocked</Badge> : <Badge tone="amber">Locked — {missing.length} prereq(s) below 70%</Badge>}
                  </li>
                )
              })}
            </ul>
          </Card>
        </div>

        <div>
          <Card className="sticky top-20">
            {selectedCourse ? (
              <div>
                <SectionTitle title={selectedCourse.title} sub={`Track ${selectedCourse.track} · ${selectedCourse.difficulty}`} />
                <p className="text-sm text-[var(--muted)]">{selectedCourse.description}</p>
                <div className="mt-3"><ProgressBar value={courseProgress(s.lessonProgress, selectedCourse.id).pct} /></div>
                <p className="mt-2 text-sm">Prerequisites: {selectedCourse.prerequisites.length ? selectedCourse.prerequisites.map((id) => courseById(id)?.title ?? id).join(', ') : 'None — start here.'}</p>
                <Link to={`/courses/${selectedCourse.id}`} className="mt-3 inline-block rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white">Open course</Link>
              </div>
            ) : (
              <div>
                <SectionTitle title="Dependency map" sub="Select a node on the left to inspect it." />
                <p className="text-sm text-[var(--muted)]">Three chains are mapped: Python → AI Engineering, Mathematics → ML, and Programming → Production AI. Every course also lists its own prerequisites on its page, with a warning (and an override — you are never blocked) when foundations are weak.</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
