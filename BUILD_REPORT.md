# BUILD REPORT — DS Journey OS (deployable codebase)

**Date:** 2026-12-09
**Repo:** `~/workspace/ds-journey-os/` (NOT a Muse space — the existing `ds-journey-os` web artifact was left untouched)
**Deploy target:** https://datascience.rabindrapandit.com.np (Cloudflare Pages + Supabase)

## Build result

- ✅ `npm run build` passes (tsc + Vite, ~1.8s). Output in `dist/` (893 kB JS, 260 kB gzip — chunk-size warning only, no error).
- ✅ Production smoke test: `vite preview` served `index.html` (200) and `manifest.webmanifest` (200).
- ✅ Curriculum counts verified in both app and SQL: **9 tracks, 175 courses, 816 lessons, 286 prerequisite links** (`supabase/seed.sql` generated from `src/data/curriculum.ts` via `npm run seed`).
- ✅ No secrets in the repo: grep finds `service-role` only in comments warning never to use it. No `.env` file exists; `.env.example` holds placeholders only.

## What was built

- **App shell:** React 19 + TypeScript + Vite, Tailwind v4, React Router (hash routing — works with zero server config; `_redirects` SPA fallback also shipped), light/dark/system theme, collapsible sidebar, mobile bottom nav, top bar with Ctrl/Cmd+K global search + command palette, breadcrumbs on every page.
- **19 pages:** Dashboard, My Degree, Curriculum, Courses (+ course detail), Learning Roadmap, AI Engineering, Data Science, Mathematics, Projects, Skill Matrix, Study Planner, Focus Room, Notes, Revision Center, Assessments, Career Center, Analytics, AI Learning Assistant, Settings.
- **Curriculum Tracks A–I, fully seeded:** A CS Foundations (15), B Maths for AI/DS (10), C Data Science Core (17), D ML (18), E Deep Learning (16), F AI Engineering PRIMARY (56 in 6 groups), G Data Engineering (13), H Cloud & MLOps (16, one primary provider selectable in Settings), I Advanced AI & Research (14). Every course has description, difficulty, prerequisites, objectives, duration, lessons, resources and a project suggestion.
- **Prerequisite engine:** 3 dependency chains (Python→AI Eng, Maths→ML, Programming→Production AI), per-course missing-prerequisite detection (<70% = warning with override, never a block), visual dependency map with clickable nodes, "what unlocks what" list.
- **Mastery rule (enforced):** a lesson can be marked Mastered only when all 5 evidence checks are ticked (understanding, practice, assessment, revision, independent implementation). Opening/watching never masters anything.
- **Degree module:** semester subjects (Sem 1–8), marks, attendance, faculty, assignment deadlines, mapping of real Galgotias subjects to Tracks A–I. The UI states plainly that the tracks are NOT the university syllabus.
- **Project lab:** 12 project templates (calculator, sales EDA, house price, churn, fraud, MNIST, image classification, PDF QA RAG, research assistant, support agent, production AI app), 8 stages, 11-item quality checklist + computed review score.
- **Skill Matrix:** 19 skills, 5 levels, evidence required before Advanced/Professional (enforced with an alert + honest "no evidence" flag), career readiness for Data Analyst / Data Scientist / ML Engineer / AI Engineer / Senior AI Engineer — Senior explicitly capped by real experience.
- **Planner / Focus / Revision / Assessments / Analytics:** intelligent daily suggestions from real records (overdue, revision due, next lesson, assignments), time blocks with planned vs actual, confirmed blocks never overwritten; Pomodoro 25/5, 50/10, 90/15 + custom, distraction log, completion report, paused time not counted; SM-2-inspired spaced repetition (Day 1/3/7/14/30/60) with mistake tracking and exam mode; quiz attempts with accuracy and weak topics; Recharts analytics computed only from real records (empty = 0).
- **AI Assistant:** calls Supabase Edge Function `ai-assistant` when configured; when not configured (or on error) it answers with a **labelled local rule-based engine** over the user's real records — never fake AI.
- **Supabase backend:** `supabase/migrations/001_init.sql` (~50 user tables, UUID PKs, FKs, indexes, RLS "own rows" policies, 4 private storage buckets with user-scoped policies), `002_curriculum.sql` (shared curriculum tables, authenticated-read only; skill catalogue), `supabase/seed.sql` (generated, structure only, no fake progress), `supabase/functions/ai-assistant/index.ts` (server-side key only, 503 when unconfigured). Frontend uses `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` only. Auth: email/password + magic-link fallback. Export (JSON/CSV/Markdown) + full data deletion in Settings.
- **Cloudflare deployment:** `wrangler.toml`, `public/_headers` (security headers + CSP), `public/_redirects` (SPA fallback), PWA manifest + service worker (app shell only — user data never cached, never overwritten from cache).
- **Docs:** `README.md`, `DEPLOY.md` (exact 8 steps: Supabase → migrations → GitHub → Pages env vars → custom domain → Auth redirects → optional AI key → acceptance checklist), `.env.example`, `.gitignore` (excludes `.env`, `node_modules`, `dist`).

## What Rabindra still needs to do (his side)

1. Create a Supabase project and run `001_init.sql`, `002_curriculum.sql`, `seed.sql` in the SQL Editor.
2. Push this repo to GitHub, connect it in Cloudflare Pages (build `npm run build`, output `dist`), set `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` env vars.
3. Add custom domain `datascience.rabindrapandit.com.np` in Pages and set Supabase Auth redirect URLs.
4. (Optional) Deploy the `ai-assistant` Edge Function and set `OPENAI_API_KEY` as a server secret for real AI answers.

## NOT verified (needs his live accounts)

- Live Supabase connection, migrations actually running, RLS behaviour against a real project, and Auth email delivery — no Supabase project or keys were provided, so this was verified only in Local mode (clearly labelled in-app).
- Live AI key / Edge Function invocation — the function code is shipped but untested against a real provider.
- The real Cloudflare deployment and custom domain DNS — he deploys it himself; nothing was deployed from here.
- Mobile on-device check — responsive layouts are implemented (mobile-first, bottom nav) but not tested on a real phone.

## Known limitations

- Chunk-size warning: single 893 kB JS bundle (Recharts + Supabase). Works fine; code-splitting is a future optimisation, not a blocker.
- `lucide-react` in this environment is v1.89 (unusual versioning) — `Github` icon is not exported, so GitHub links use the generic external-link icon.
- Local mode stores data in the browser's localStorage as an offline cache only. It is labelled as such everywhere; it is not presented as a database.
