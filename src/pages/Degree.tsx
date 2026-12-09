import { useState } from 'react'
import { TRACKS } from '../data/curriculum'
import { useStore } from '../lib/store'
import { Badge, Btn, Card, Crumb, EmptyState, Field, SectionTitle, inputCls } from '../components/ui'

export default function DegreePage() {
  const s = useStore()
  const [semester, setSemester] = useState(1)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [faculty, setFaculty] = useState('')
  const [mapped, setMapped] = useState('')
  const [asgTitle, setAsgTitle] = useState('')
  const [asgDue, setAsgDue] = useState('')
  const [asgSubject, setAsgSubject] = useState('')

  const subjects = s.subjects.filter((x) => x.semester === semester)
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8]
  const avgAttendance = subjects.length ? Math.round(subjects.reduce((n, x) => n + (x.attendancePct ?? 0), 0) / subjects.length) : 0
  const avgMarks = subjects.filter((x) => x.marks !== undefined).length
    ? Math.round(subjects.filter((x) => x.marks !== undefined).reduce((n, x) => n + (x.marks ?? 0) / (x.totalMarks ?? 100) * 100, 0) / subjects.filter((x) => x.marks !== undefined).length)
    : 0

  return (
    <div>
      <Crumb items={[{ label: 'Dashboard', to: '/' }, { label: 'My Degree' }]} />
      <SectionTitle title="My Degree — BSc CS (Data Science), Galgotias University" sub="University subjects are kept separate from professional courses, but mapped to Tracks A–I so nothing is learned twice." />
      <Card className="mb-4 border-blue-200 bg-blue-50/60 dark:bg-blue-950/30">
        <p className="text-sm"><strong>Important:</strong> the curriculum tracks are not your university syllabus. Add your actual Galgotias subjects below and map each one to a track — e.g. a university Python subject maps to Track A / Module 02. Upload syllabus PDFs in Settings → Storage (Supabase Storage bucket <code>syllabus</code>) once connected.</p>
      </Card>

      <div className="mb-4 flex flex-wrap gap-2">
        {semesters.map((n) => (
          <button key={n} onClick={() => setSemester(n)} className={`rounded-lg border px-3 py-2 text-sm ${semester === n ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)]'}`}>Semester {n}</button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Card><p className="text-xs text-[var(--muted)]">Subjects (Sem {semester})</p><p className="text-2xl font-semibold">{subjects.length}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Avg attendance</p><p className="text-2xl font-semibold">{subjects.length ? `${avgAttendance}%` : '—'}</p></Card>
        <Card><p className="text-xs text-[var(--muted)]">Avg marks</p><p className="text-2xl font-semibold">{avgMarks ? `${avgMarks}%` : '—'}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title={`Semester ${semester} subjects`} />
          {subjects.length === 0 ? <EmptyState title="No subjects yet" body="Add your actual Galgotias subjects for this semester. They are your source of truth — the tracks are the professional map." /> : (
            <ul className="space-y-3">
              {subjects.map((sub) => (
                <li key={sub.id} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{sub.name} {sub.code ? <span className="text-xs text-[var(--muted)]">({sub.code})</span> : null}</p>
                      <p className="text-xs text-[var(--muted)]">{sub.faculty ? `Faculty: ${sub.faculty} · ` : ''}{sub.credits ? `${sub.credits} credits · ` : ''}{sub.mappedTrackId ? `Mapped to Track ${sub.mappedTrackId}` : 'Not mapped yet'}</p>
                    </div>
                    <button className="text-xs text-red-600 hover:underline" onClick={() => s.deleteSubject(sub.id)}>Delete</button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Field label="Marks (obtained)">
                      <input type="number" className={inputCls} value={sub.marks ?? ''} placeholder="e.g. 78" onChange={(e) => s.updateSubject(sub.id, { marks: e.target.value === '' ? undefined : Number(e.target.value), totalMarks: sub.totalMarks ?? 100 })} />
                    </Field>
                    <Field label="Attendance %">
                      <input type="number" className={inputCls} value={sub.attendancePct ?? ''} placeholder="e.g. 85" onChange={(e) => s.updateSubject(sub.id, { attendancePct: e.target.value === '' ? undefined : Number(e.target.value) })} />
                    </Field>
                  </div>
                  <Field label="Map to curriculum track">
                    <select className={inputCls} value={sub.mappedTrackId ?? ''} onChange={(e) => s.updateSubject(sub.id, { mappedTrackId: e.target.value || undefined })}>
                      <option value="">— not mapped —</option>
                      {TRACKS.map((t) => <option key={t.id} value={t.id}>Track {t.id} — {t.title}</option>)}
                    </select>
                  </Field>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 space-y-2 border-t pt-4">
            <h4 className="font-medium">Add subject</h4>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Subject name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Programming in Python" /></Field>
              <Field label="Code"><input className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. BCS-101" /></Field>
              <Field label="Faculty"><input className={inputCls} value={faculty} onChange={(e) => setFaculty(e.target.value)} placeholder="Teacher name" /></Field>
              <Field label="Map to track"><select className={inputCls} value={mapped} onChange={(e) => setMapped(e.target.value)}><option value="">— later —</option>{TRACKS.map((t) => <option key={t.id} value={t.id}>Track {t.id} — {t.title}</option>)}</select></Field>
            </div>
            <Btn onClick={() => { if (!name.trim()) return; s.addSubject({ semester, name: name.trim(), code: code.trim() || undefined, faculty: faculty.trim() || undefined, mappedTrackId: mapped || undefined }); setName(''); setCode(''); setFaculty(''); setMapped('') }}>Add subject</Btn>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Assignments & deadlines" sub="University assignments, internal assessments and exams." />
          {s.assignments.length === 0 ? <EmptyState title="No assignments yet" body="Add assignment deadlines here — the Study Planner pulls them into your daily plan automatically." /> : (
            <ul className="space-y-2">
              {s.assignments.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                  <span>
                    <span className="font-medium">{a.title}</span>
                    <span className="block text-xs text-[var(--muted)]">Due {a.dueDate}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Badge tone={a.status === 'graded' ? 'green' : a.status === 'submitted' ? 'blue' : 'amber'}>{a.status}</Badge>
                    <select className="rounded border bg-[var(--surface)] px-1 py-1 text-xs" value={a.status} onChange={(e) => s.updateAssignment(a.id, { status: e.target.value as 'pending' | 'submitted' | 'graded' })}>
                      <option value="pending">Pending</option><option value="submitted">Submitted</option><option value="graded">Graded</option>
                    </select>
                    <button className="text-xs text-red-600 hover:underline" onClick={() => s.deleteAssignment(a.id)}>Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 space-y-2 border-t pt-4">
            <h4 className="font-medium">Add assignment</h4>
            <Field label="Title"><input className={inputCls} value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="e.g. DBMS lab file" /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Due date"><input type="date" className={inputCls} value={asgDue} onChange={(e) => setAsgDue(e.target.value)} /></Field>
              <Field label="Subject"><select className={inputCls} value={asgSubject} onChange={(e) => setAsgSubject(e.target.value)}><option value="">—</option>{s.subjects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
            </div>
            <Btn onClick={() => { if (!asgTitle.trim() || !asgDue) return; s.addAssignment({ title: asgTitle.trim(), dueDate: asgDue, status: 'pending', subjectId: asgSubject || undefined }); setAsgTitle(''); setAsgDue('') }}>Add assignment</Btn>
          </div>
        </Card>
      </div>
    </div>
  )
}
