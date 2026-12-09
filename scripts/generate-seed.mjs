import { build } from 'esbuild'
import { writeFileSync } from 'fs'
await build({ entryPoints: ['src/data/curriculum.ts'], bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/curriculum.mjs', logLevel: 'silent' })
const { TRACKS, TOTAL_COURSES, TOTAL_LESSONS } = await import('/tmp/curriculum.mjs')
const esc = (s) => "'" + String(s ?? '').replace(/'/g, "''") + "'"
const lines = []
lines.push('-- DS Journey OS — seed.sql (GENERATED from src/data/curriculum.ts — do not hand-edit)')
lines.push(`-- ${TRACKS.length} tracks, ${TOTAL_COURSES} courses, ${TOTAL_LESSONS} lessons. Structure only — NO user progress is seeded.`)
lines.push('-- Run after migrations 001 + 002, in Supabase Dashboard → SQL Editor.')
lines.push('')
for (const t of TRACKS) {
  lines.push(`insert into public.curriculum_tracks (id, label, title, description, priority) values (${esc(t.id)}, ${esc(t.label)}, ${esc(t.title)}, ${esc(t.description)}, ${t.priority}) on conflict (id) do update set title = excluded.title, description = excluded.description, priority = excluded.priority;`)
}
lines.push('')
for (const t of TRACKS) for (const c of t.courses) {
  const obj = JSON.stringify(c.objectives)
  lines.push(`insert into public.courses (id, track_id, title, description, difficulty, duration_hours, priority, objectives, project) values (${esc(c.id)}, ${esc(t.id)}, ${esc(c.title)}, ${esc(c.description)}, ${esc(c.difficulty)}, ${c.durationHours}, ${c.priority}, ${esc(obj)}::jsonb, ${c.project ? esc(c.project) : 'NULL'}) on conflict (id) do update set title = excluded.title, description = excluded.description, difficulty = excluded.difficulty, duration_hours = excluded.duration_hours, priority = excluded.priority, objectives = excluded.objectives, project = excluded.project;`)
  for (const p of c.prerequisites) {
    lines.push(`insert into public.prerequisites (course_id, prerequisite_course_id) values (${esc(c.id)}, ${esc(p)}) on conflict (course_id, prerequisite_course_id) do nothing;`)
  }
  c.topics.forEach((topic, i) => {
    lines.push(`insert into public.lessons (course_id, title, position) values (${esc(c.id)}, ${esc(topic)}, ${i + 1}) on conflict (course_id, title) do nothing;`)
  })
  for (const r of c.resources) {
    lines.push(`insert into public.lesson_resources (course_id, title, url, kind) values (${esc(c.id)}, ${esc(r.title)}, ${esc(r.url)}, ${esc(r.kind)}) on conflict do nothing;`)
  }
}
writeFileSync('supabase/seed.sql', lines.join('\n') + '\n')
console.log(`tracks=${TRACKS.length} courses=${TOTAL_COURSES} lessons=${TOTAL_LESSONS} lines=${lines.length}`)
