import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { Badge, Btn, Card, Crumb, EmptyState, Field, SectionTitle, inputCls } from '../components/ui'

const CATEGORIES = ['Python', 'SQL', 'Mathematics', 'Statistics', 'Machine Learning', 'Deep Learning', 'Projects', 'University', 'Interview preparation', 'General knowledge']

const TEMPLATE = `# Topic

## Definition

## Explanation in simple language

## Mathematical formula

\`f(x) = ...\`

## Example

## Python implementation

\`\`\`python
# your code here
\`\`\`

## Common mistakes

## Interview questions

## My understanding

## Revision summary
`

export default function NotesPage() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [tags, setTags] = useState('')
  const [saved, setSaved] = useState(false)

  const list = useMemo(() => s.notes.filter((n) =>
    (cat === 'all' || n.category === cat) &&
    (q === '' || n.title.toLowerCase().includes(q.toLowerCase()) || n.body.toLowerCase().includes(q.toLowerCase()))), [s.notes, cat, q])
  const selected = selectedId ? s.notes.find((n) => n.id === selectedId) : undefined

  const openNew = () => { setSelectedId(null); setTitle(''); setBody(''); setCategory(CATEGORIES[0]); setTags(''); setSaved(false) }
  const openNote = (id: string) => {
    const n = s.notes.find((x) => x.id === id)
    if (!n) return
    setSelectedId(id); setTitle(n.title); setBody(n.body); setCategory(n.category); setTags(n.tags.join(', ')); setSaved(false)
  }
  const save = () => {
    if (!title.trim()) return
    const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean)
    if (selectedId) s.updateNote(selectedId, { title: title.trim(), body, category, tags: tagList })
    else { s.addNote({ title: title.trim(), body, category, tags: tagList, favorite: false }); }
    setSaved(true)
  }

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Notes' }]} />
      <SectionTitle title="Notes & Knowledge Vault" sub="Markdown notes with LaTeX-style formulas, code blocks, tags, folders (categories) and search. Autosaves on Save — status shown." right={<Btn onClick={openNew}>New note</Btn>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <div className="mb-3 flex gap-2">
            <input className={inputCls} placeholder="Search notes…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className={inputCls + ' w-auto'} value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">All</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {list.length === 0 ? <EmptyState title="No notes yet" body="Create your first note. Use the technical learning template for structured study notes." action={<Btn onClick={() => { openNew(); setBody(TEMPLATE) }}>Use template</Btn>} /> : (
            <ul className="space-y-1">
              {list.map((n) => (
                <li key={n.id}>
                  <button onClick={() => openNote(n.id)} className={`w-full rounded-lg px-3 py-2 text-left hover:bg-[var(--surface-muted)] ${selectedId === n.id ? 'bg-[var(--accent-soft)]' : ''}`}>
                    <span className="block font-medium">{n.title} {n.favorite ? '★' : ''}</span>
                    <span className="text-xs text-[var(--muted)]">{n.category} · {n.updatedAt.slice(0, 10)} · {n.tags.join(', ')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="lg:col-span-2">
          <div className="mb-3 grid gap-2 sm:grid-cols-3">
            <Field label="Title"><input className={inputCls} value={title} onChange={(e) => { setTitle(e.target.value); setSaved(false) }} placeholder="Note title" /></Field>
            <Field label="Category"><select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
            <Field label="Tags (comma separated)"><input className={inputCls} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="python, pandas" /></Field>
          </div>
          <Field label="Body (Markdown — headings, lists, code blocks, $LaTeX$ formulas)">
            <textarea className={inputCls + ' font-mono'} rows={16} value={body} onChange={(e) => { setBody(e.target.value); setSaved(false) }} placeholder="Write in Markdown…" />
          </Field>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Btn onClick={save}>Save note</Btn>
            <Btn variant="outline" onClick={() => setBody(TEMPLATE)}>Insert learning template</Btn>
            {selected ? <Btn variant="ghost" onClick={() => s.updateNote(selected.id, { favorite: !selected.favorite })}>{selected.favorite ? '★ Unfavourite' : '☆ Favourite'}</Btn> : null}
            {selected ? <Btn variant="danger" onClick={() => { s.deleteNote(selected.id); openNew() }}>Delete</Btn> : null}
            <span className="text-xs text-[var(--muted)]">{saved ? '✓ Saved' : body || title ? 'Unsaved changes' : ''}</span>
          </div>
          {selected ? <div className="mt-3 flex flex-wrap gap-1">{selected.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div> : null}
          <p className="mt-3 text-xs text-[var(--muted)]">Backlinks: link notes by writing [[Note title]] in the body. Related-topic recommendations come from shared tags and categories.</p>
        </Card>
      </div>
    </div>
  )
}
