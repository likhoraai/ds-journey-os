import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { nextReviewDate, todayStr } from '../lib/utils'
import { Badge, Btn, Card, Crumb, EmptyState, Field, SectionTitle, inputCls } from '../components/ui'

type Outcome = 'forgot' | 'difficult' | 'partial' | 'understood' | 'easy'

export default function RevisionPage() {
  const s = useStore()
  const today = todayStr()
  const [showAnswer, setShowAnswer] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [a, setA] = useState('')
  const [topic, setTopic] = useState('')
  const [examMode, setExamMode] = useState(false)

  const dueToday = s.flashcards.filter((f) => f.nextReview === today)
  const overdue = s.flashcards.filter((f) => f.nextReview < today)
  const upcoming = s.flashcards.filter((f) => f.nextReview > today)
  const weak = s.flashcards.filter((f) => f.mistakes >= 2 || f.confidence <= 2)
  const mastered = s.flashcards.filter((f) => f.reviewCount >= 5 && f.confidence >= 4 && f.mistakes === 0)
  const queue = useMemo(() => [...overdue, ...dueToday].sort((x, y) => y.mistakes - x.mistakes), [overdue, dueToday])
  const current = queue[0]

  const grade = (cardId: string, outcome: Outcome) => {
    const card = s.flashcards.find((f) => f.id === cardId)
    if (!card) return
    const mistakes = outcome === 'forgot' || outcome === 'difficult' ? card.mistakes + 1 : card.mistakes
    const confidence = outcome === 'easy' ? Math.min(5, card.confidence + 1) : outcome === 'forgot' ? 1 : card.confidence
    s.updateFlashcard(cardId, {
      reviewCount: card.reviewCount + 1, mistakes, confidence,
      nextReview: nextReviewDate(confidence, mistakes, card.reviewCount + 1, outcome),
    })
    setShowAnswer(null)
  }

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Revision Center' }]} />
      <SectionTitle
        title="Revision Center — spaced repetition"
        sub="Intervals: Day 1, 3, 7, 14, 30, 60 (SM-2-inspired, transparent). Repeated mistakes return sooner. This improves recall practice — it does not guarantee memory retention."
        right={<Btn variant={examMode ? 'primary' : 'outline'} onClick={() => setExamMode(!examMode)}>{examMode ? 'Exam mode: ON' : 'Exam mode: off'}</Btn>}
      />
      {examMode ? <Card className="mb-4 border-amber-300 bg-amber-50 dark:bg-amber-950/40"><p className="text-sm">Exam mode: answers stay hidden until you commit a self-grade. Work through the queue below without peeking.</p></Card> : null}

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card><p className="text-xs text-[var(--muted)]">Due today</p><p className="text-2xl font-semibold">{dueToday.length}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Overdue</p><p className="text-2xl font-semibold text-red-600">{overdue.length}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Weak topics</p><p className="text-2xl font-semibold">{weak.length}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Upcoming</p><p className="text-2xl font-semibold">{upcoming.length}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Mastered</p><p className="text-2xl font-semibold text-emerald-600">{mastered.length}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Today's revision queue" sub="Weakest and most-mistaken cards first." />
          {current ? (
            <div>
              <p className="text-xs text-[var(--muted)]">{current.topic} · reviewed {current.reviewCount}× · {current.mistakes} mistake{current.mistakes === 1 ? '' : 's'}</p>
              <p className="mt-2 text-lg font-semibold">{current.question}</p>
              {showAnswer === current.id ? (
                <div className="mt-3 rounded-lg bg-[var(--surface-muted)] p-3 text-sm">{current.answer}</div>
              ) : (
                <Btn variant="outline" onClick={() => setShowAnswer(current.id)}>Reveal answer</Btn>
              )}
              {showAnswer === current.id ? (
                <div className="mt-3">
                  <p className="mb-2 text-xs font-medium text-[var(--muted)]">How well did you remember it?</p>
                  <div className="flex flex-wrap gap-2">
                    {(['forgot', 'difficult', 'partial', 'understood', 'easy'] as Outcome[]).map((o) => (
                      <button key={o} onClick={() => grade(current.id, o)} className="rounded-lg border px-3 py-2 text-sm capitalize hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]">{o}</button>
                    ))}
                  </div>
                </div>
              ) : null}
              <p className="mt-3 text-xs text-[var(--muted)]">{queue.length - 1} more card{queue.length - 1 === 1 ? '' : 's'} in today's queue.</p>
            </div>
          ) : (
            <EmptyState title="Queue clear" body="No cards due today. Add flashcards below, or come back tomorrow — the queue is built from your real review dates." />
          )}
          {weak.length > 0 ? (
            <div className="mt-4 border-t pt-3">
              <p className="mb-2 text-sm font-medium">Weak topics (most mistakes / low confidence)</p>
              <div className="flex flex-wrap gap-1">{weak.map((f) => <Badge key={f.id} tone="red">{f.topic} · {f.mistakes}✗</Badge>)}</div>
            </div>
          ) : null}
        </Card>

        <Card>
          <SectionTitle title="Add flashcard" />
          <div className="space-y-2">
            <Field label="Question"><input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} /></Field>
            <Field label="Answer"><textarea className={inputCls} rows={3} value={a} onChange={(e) => setA(e.target.value)} /></Field>
            <Field label="Topic"><input className={inputCls} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Bayes theorem" /></Field>
            <Btn onClick={() => { if (!q.trim() || !a.trim()) return; s.addFlashcard({ question: q.trim(), answer: a.trim(), topic: topic.trim() || 'General', difficulty: 2, confidence: 1, nextReview: today, reviewCount: 0, mistakes: 0 }); setQ(''); setA(''); setTopic('') }}>Add card</Btn>
          </div>
          <div className="mt-4 border-t pt-3">
            <p className="mb-2 text-sm font-medium">All cards ({s.flashcards.length})</p>
            <ul className="max-h-64 space-y-1 overflow-y-auto">
              {s.flashcards.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-2 rounded border px-2 py-1.5 text-sm">
                  <span className="truncate">{f.question}</span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-[var(--muted)]">next {f.nextReview} <button className="text-red-600 hover:underline" onClick={() => s.deleteFlashcard(f.id)}>Delete</button></span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  )
}
