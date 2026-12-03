# INSTRUCTIONS.md — how to build `sikom-workshop` with Kilo Code

This file is for **you** (and the agent, for commands and conventions). The agent's behavior rules live in `MASTER_PROMPT.md`.

---

## 1. The five files and what each is for

| File | Purpose | Who edits it |
|---|---|---|
| `DESCRIPTION.md` | What to build: requirements, use cases, API, data, function names, snippets | You (rarely); agent never rewrites it |
| `MASTER_PROMPT.md` | The prompt you paste into Kilo; engineering rules; phase kickoff blocks | You |
| `PROGRESS.md` | Checklist, SITREP, session log | Agent every session |
| `BLOCKERS.md` | Open decisions with defaults, report inconsistencies, risks | Both |
| `INSTRUCTIONS.md` | Setup, commands, workflow (this file) | You |

---

## 2. One-time setup

### 2.1 Prerequisites
Node 20+, npm, Git, Docker Desktop (for local Postgres), VS Code with the Kilo Code extension and a model/provider configured.

### 2.2 Create the repo

```bash
mkdir sikom-workshop && cd sikom-workshop
git init
# copy the five .md files into the repo root
git add . && git commit -m "docs: add project brief, prompt, progress, blockers, instructions"
```

### 2.3 Add `AGENTS.md` (keeps the agent pointed at the right files)

Create `AGENTS.md` in the repo root (the agent will also create it in P0.9, but having it from the start helps):

```md
# Agent instructions
Project: sikom-workshop (SP module of BCC SIKOM). Standalone but mergeable.
Always read, in order: PROGRESS.md, BLOCKERS.md, then the needed sections of DESCRIPTION.md.
Rules and phases: MASTER_PROMPT.md. Commands and conventions: INSTRUCTIONS.md.
Never rewrite DESCRIPTION.md. Never stop for a decision that has a default in BLOCKERS.md.
Always finish a session by updating PROGRESS.md and printing the SITREP.
```

### 2.4 Local database

The agent creates `docker-compose.yml` in P0.3. Afterwards:

```bash
docker compose up -d            # Postgres on :5432
cp .env.example .env            # then edit JWT_SECRET
```

---

## 3. Skills (what to install, and where Kilo looks)

Kilo Code implements the open **Agent Skills** format (a folder with a `SKILL.md`). Skill directory conventions have changed between Kilo versions, so check which one you have before copying anything:

- Current docs describe project skills in `.kilo/skills/` and global skills in `~/.kilo/skills/`, and say Kilo also loads the open-standard locations `.agents/skills/` and `~/.agents/skills/` by default.
- Older docs describe `.kilocode/skills/` and `~/.kilocode/skills/`, plus mode-specific folders such as `skills-code/` and `skills-architect/`. Skills there are loaded when VS Code starts, so reload the window after adding one.

**Safest choice: put project skills in `.agents/skills/<name>/SKILL.md`.** The folder name must match the `name:` field in the skill's frontmatter.

### 3.1 Links

| Purpose | Skill / source | Link | Install |
|---|---|---|---|
| How Kilo loads skills (current) | Kilo docs | https://kilo.ai/docs/features/skills | n/a |
| How Kilo loads skills (older layout, per-mode folders) | Kilo docs | https://kilo.ai/docs/customize/skills | n/a |
| Skills maintained by Kilo | `Kilo-Org/skills` | https://github.com/Kilo-Org/skills | `npx skills add Kilo-Org/skills` |
| **Database design, indexes, constraints, RLS** | `supabase-postgres-best-practices` (also a general `supabase` skill) | https://github.com/supabase/agent-skills | `npx skills add supabase/agent-skills --skill supabase-postgres-best-practices` |
| **React quality and performance** | `react-best-practices` | https://github.com/vercel-labs/agent-skills | `npx skills add vercel-labs/agent-skills` (pick the React skill) |
| **UI/accessibility audit** | `web-design-guidelines` | https://github.com/vercel-labs/agent-skills | same repo, pick it in the installer |
| **Component structure** | `composition-patterns` | https://github.com/vercel-labs/agent-skills | same repo |
| **Frontend visual design** | `frontend-design` | https://github.com/anthropics/skills | copy the folder into `.agents/skills/` |
| **Writing your own project skills** | `skill-creator` | https://github.com/anthropics/skills | copy the folder into `.agents/skills/` |
| The open format itself | Agent Skills spec | https://agentskills.io/ | n/a |

> I verified the Kilo docs, `Kilo-Org/skills`, `supabase/agent-skills` and `vercel-labs/agent-skills` while preparing this. For `anthropics/skills` I am going from memory of its contents (`frontend-design`, `skill-creator`), so check the repo's folder list before copying. Installers pull third-party instructions into your agent, so read a skill's `SKILL.md` before enabling it.

### 3.2 Which skill helps in which phase

| Phase | Skills |
|---|---|
| P0 | `skill-creator` (only if you add project skills) |
| P1 (database) | `supabase-postgres-best-practices` |
| P2–P6 (backend) | `supabase-postgres-best-practices` for query/index review; your own `sp-bce-conventions` (below) |
| P3–P8 (frontend) | `react-best-practices`, `composition-patterns`, `frontend-design` |
| P8 (polish) | `web-design-guidelines` (accessibility, focus, forms) |
| P9 (hardening) | your own `sp-security-checklist` (below) |

Do not install everything at once. Each installed skill adds description text to the agent's context, which costs tokens. Start with the Postgres and React skills.

### 3.3 Two small project skills worth writing (5 minutes each)

`.agents/skills/sp-bce-conventions/SKILL.md`

```md
---
name: sp-bce-conventions
description: Naming and layering rules for the sikom-workshop backend. Use when creating or editing routes, controllers or models.
---
# sp-bce-conventions
- routes: parse input, call one controller method, throw AppError(code). No SQL, no business logic.
- controllers: names from DESCRIPTION.md §16; first line comment `// PC-SP-xx │ UC-SP-xx │ SD-SP-xx │ <FR>`; never touch req/res.
- models: only place with SQL; parameterized; alias camelCase columns on read (`fullName AS "fullName"`).
- errors: only codes from DESCRIPTION.md §13.3, shape { message: CODE }.
- student endpoints take the NIM from req.nim (resolveStudent), never from body/query.
```

`.agents/skills/sp-security-checklist/SKILL.md`

```md
---
name: sp-security-checklist
description: Security review checklist for sikom-workshop. Use in the hardening phase or before merging a route that handles auth, files or personal data.
---
# sp-security-checklist
1. Any SQL built with string concatenation? Replace with parameters.
2. Does any student route read nim from the request? It must use req.nim.
3. Is every admin route behind requireAuth + requireRole('admin') + resolveAdmin?
4. Are download paths resolved inside UPLOAD_DIR (no `..`)? Is eligibility checked first?
5. Are NIMs or tokens logged in full? Mask to the last 3 digits.
6. Are rate limits on /api/auth/* and /api/attendance?
7. Does the app refuse to start in production without JWT_SECRET?
```

---

## 4. The working loop

### 4.1 First session

1. Open the repo in VS Code with Kilo Code.
2. Choose **Orchestrator** mode if available, otherwise **Code** mode.
3. Paste all of `MASTER_PROMPT.md`.
4. Let it run **P0**. Check the exit check yourself (commands in §6).
5. Commit if the agent did not.

### 4.2 Every later session (short prompt)

Paste this, and nothing else:

```
Continue the sikom-workshop project. Follow MASTER_PROMPT.md §3 (session protocol).
Read PROGRESS.md and BLOCKERS.md, run the tests, then continue with the first unchecked task.
Finish with the SITREP.
```

### 4.3 If tokens run out in the middle of a session

1. Check `git status`. Commit working changes (`wip: ...`) or `git stash` broken ones.
2. Open `PROGRESS.md`. If the SITREP is stale, update it yourself in two lines: what was done, what is red.
3. Start a **new chat/task** and paste the short prompt from §4.2. Nothing else is needed; the state is in the files.

### 4.4 When to switch Kilo mode

| Situation | Mode |
|---|---|
| Planning a phase, reviewing design | Architect |
| Writing slices | Code |
| A test is red and you do not know why | Debug |
| You want an explanation | Ask |

### 4.5 Reviewing the agent (5 checks per phase)

1. Run the phase **exit check** yourself.
2. `git log --oneline` shows small commits with sensible messages.
3. `grep -rn "SELECT\|INSERT\|UPDATE" backend/src --include=*.js` shows SQL **only** inside `models/`.
4. Every controller method has its `// PC-SP-xx` comment.
5. `PROGRESS.md` ticks match reality.

---

## 5. Conventions

| Topic | Rule |
|---|---|
| Names | Exactly as in `DESCRIPTION.md` §16. Do not rename PC/UC/SD-linked things. |
| Errors | `{ "message": "<ERROR_CODE>" }`, catalog in `DESCRIPTION.md` §13.3 |
| Commits | `feat(registration): ...`, `fix(attendance): ...`, `test(verification): ...`, `docs: ...`, `chore: ...` |
| Branches | `main` always green. Optional: one branch per phase (`phase/p3-registration`). |
| Time | Store `TIMESTAMPTZ`; display in `Asia/Jakarta`. Controllers use an injectable `Clock`. |
| Data | Fictional only. `uploads/` and `.env` are git-ignored. |
| Tests | Each alternative flow in `DESCRIPTION.md` §7.3 has a test. Separate test database. |
| Docs | Never edit `DESCRIPTION.md` casually; new IDs go in `docs/REPORT_DELTA.md`. |

---

## 6. Commands (agent creates the scripts in P0)

```bash
# infrastructure
docker compose up -d
docker compose down

# backend
cd backend
npm install
npm run migrate          # apply db/migrations
npm run seed             # fictional data
npm run dev              # http://localhost:4000
npm test                 # Vitest + Supertest (uses the test database)
npm run test:coverage
npm run lint

# frontend
cd ../frontend
npm install
npm run dev              # http://localhost:5173
npm run lint
```

### Dev accounts created by the seed (all fictional)

| Role | E-mail | Password |
|---|---|---|
| student | `student1@student.example` | `Password123!` (dev only) |
| admin | `admin1@bcc.example` | `Password123!` (dev only) |

### Smoke test of the whole flow by hand

1. Sign in as `admin1`, open the workshop that is `REGISTRATION_OPEN`.
2. Sign in as `student1`, register; try again and see the duplicate message.
3. As admin, start the session (`ONGOING`).
4. As `student1`, check in. As an unregistered student, try and see `NOT_REGISTERED`.
5. As admin, open the attendance panel, resolve unmatched entries, end the session, finalize.
6. As `student1`, open participation history and see `ATTENDED`; download a material.

---

## 7. Phase exit checks (quick reference)

| Phase | Run this |
|---|---|
| P0 | `docker compose up -d`; `cd backend && npm test`; open `/api/health` and the React page |
| P1 | `npm run migrate && npm run seed` on a fresh DB; constraint tests green |
| P2 | Student and admin sign in; student token on `/api/verification/1/present` → 403 |
| P3 | Register → 201; again → 409 `DUPLICATE`; two parallel requests → one row |
| P4 | Check-in works only for `ONGOING` + registered; second tap → `ALREADY_RECORDED` |
| P5 | Unmatched entry correctable; finalize once; second finalize → `ALREADY_FINALIZED`; history shows `ATTENDED` |
| P6 | Eligible student downloads; non-registered student 403; `../` path rejected |
| P7 | Create → open → start → end a workshop and attach a file from the UI |
| P8 | 375 px viewport walk-through, no console errors |
| P9 | Rate-limit and header tests green; no SQL concatenation |
| P10 | Clean clone follows this file and the E2E passes |

---

## 8. Keeping the report in sync

The code adds things your Modul I–IV do not contain yet. After the build, `docs/REPORT_DELTA.md` (P10.4) lists them. Expect to add or change:

| Report part | Add / change |
|---|---|
| Modul I user stories | US-SP-08…12 (if you keep them) |
| Modul III use cases | UC-SP-14, UC-SP-15; Alt 3 in UC-SP-04 and UC-SP-02; Alt 3 in UC-SP-09 |
| Modul III sequence | SD-SP-04…06 |
| Modul III pseudocode | PC-SP-08…22 |
| Modul III class diagram | Route adapters or an architecture note (assistant's comment #18) |
| Modul III PDM | Align with the DDL (BLOCKERS B-03, B-04, B-06, B-10) |
| Modul IV code | Fix SC03 (B-05); update SC09/SC10 and UI01/UI03 for authenticated NIM (B-01) |
| Modul IV traceability | Fill the `-` rows for UC-SP-01, 03, 05, 06 |

Remember the lecturer rules from your notes: user stories contain nothing technical; use cases show only user actions; no activity/DFD/conceptual model in Bab 3; domain model is class names with connections and cardinality only.

---

## 9. Merging into SIKOM later

Follow `DESCRIPTION.md` §19. In short: swap the auth module for the shared one, widen the `users.role` CHECK, mount the route prefixes, keep `WorkshopMaterial` behind `MaterialStorage`, run the tests against the merged database.

---

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `column "fullname" does not exist` or `undefined` fields in JSON | camelCase folded to lowercase | Alias on read: `fullName AS "fullName"` |
| `23505` unique violation surfaces as 500 | not mapped | Catch it in the controller and return the domain error |
| Skill is ignored | wrong folder for your Kilo version, or `name` ≠ folder name | See §3; reload VS Code |
| Verification panel crashes | old `verifyAgainstRoster` without `workshop` | Use the fixed version in `DESCRIPTION.md` §17.6 |
| Check-in says not ongoing before the session | status still `REGISTRATION_CLOSED` | Admin must set `ONGOING` |
| Tests interfere with each other | shared DB state | Reset the test DB per test file (P1.4) |
