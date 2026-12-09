import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { TRACKS, courseById } from '../data/curriculum'
import { useStore } from '../lib/store'
import { courseProgress } from '../lib/utils'
import { Badge, Card, Crumb, ProgressBar, SectionTitle } from '../components/ui'

export function CurriculumPage() {
  const s = useStore()
  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Curriculum' }]} />
      <SectionTitle title="Curriculum" sub="9 tracks · Data Science is the foundation, AI Engineering is the specialization. Deep understanding, not certificates." />
      <div className="grid gap-3 md:grid-cols-2">
        {TRACKS.map((t) => {
          const done = t.courses.reduce((n, c) => n + courseProgress(s.lessonProgress, c.id).done, 0)
          const total = t.courses.reduce((n, c) => n + c.topics.length, 0)
          const pct = total ? Math.round((done / total) * 100) : 0
          return (
            <Link key={t.id} to={`/curriculum/${t.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <Badge tone={t.id === 'F' ? 'purple' : t.priority <= 2 ? 'blue' : 'neutral'}>{t.label} · Priority P{t.priority}</Badge>
                  <span className="text-xs text-[var(--muted)]">{t.courses.length} courses</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold">{t.title}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">{t.description}</p>
                <div className="mt-3"><ProgressBar value={pct} /></div>
                <p className="mt-1 flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>{done}/{total} lessons · {pct}%</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--accent)]">Open <ArrowRight size={13} /></span>
                </p>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function TrackPage({ trackId }: { trackId: string }) {
  const s = useStore()
  const track = TRACKS.find((t) => t.id === trackId)
  if (!track) return <p>Track not found.</p>
  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Curriculum', to: '/curriculum' }, { label: track.title }]} />
      <SectionTitle title={`${track.label} — ${track.title}`} sub={track.description} right={<Badge tone="blue">Priority P{track.priority}</Badge>} />
      {track.id === 'H' ? (
        <Card className="mb-4 border-blue-200 bg-blue-50/60 dark:bg-blue-950/30">
          <p className="text-sm">Primary cloud provider: <strong>{s.settings.primaryCloud}</strong> (set in Settings). You only need to master one provider — AWS, Azure or GCP — and learn the others only when necessary.</p>
        </Card>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {track.courses.map((c) => {
          const p = courseProgress(s.lessonProgress, c.id)
          return (
            <Link key={c.id} to={`/courses/${c.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--muted)]">{c.difficulty} · ~{c.durationHours}h</span>
                  <Badge tone={c.priority === 4 ? 'purple' : 'neutral'}>P{c.priority}</Badge>
                </div>
                <h3 className="mt-2 font-semibold leading-snug">{c.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{c.description}</p>
                <div className="mt-3"><ProgressBar value={p.pct} /></div>
                <p className="mt-1 text-xs text-[var(--muted)]">{p.done}/{p.total} lessons · {p.mastered} mastered</p>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function TrackDetailPage({ trackId }: { trackId: string }) {
  return <TrackPage trackId={trackId} />
}

export { courseById }
