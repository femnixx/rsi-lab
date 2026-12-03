# BLOCKERS.md — decisions, inconsistencies and risks

> **Rule for the agent:** an item with a **Default** is *not* a reason to stop. Use the default, keep building, and note it in `PROGRESS.md`'s decision log. Only items marked **blocking: yes** with no default may pause work.
> **Rule for the human:** change a decision by editing its *Default* line and setting *Status* to `decided`. The agent re-reads this file at the start of every session.

Status values: `open` · `decided` · `fixed` · `wontfix`

---

## A. Open decisions (need your call, defaults provided)

| ID | Decision | Why it matters | Options | **Default (used until you decide)** | Blocking | Status |
|---|---|---|---|---|---|---|
| D-01 | Who may access schedule and materials? | Story US-SP-05 says "once registration is confirmed"; STD-FR-05 says "attendance has been verified". They conflict. | (a) any registered student; (b) only students whose attendance was verified (`ATTENDED`) | **(a) registered students.** Switchable with `MATERIAL_ACCESS_MODE=registered\|attended`. | no | open |
| D-02 | Is there a separate "Talent Development confirms my registration" step? | Story US-SP-05 implies it; no UC, DDL or status supports it. | (a) registration is confirmed automatically on submit; (b) add `PENDING`/`CONFIRMED` statuses and an admin approve action | **(a) auto-confirm.** `REGISTERED` = confirmed. Keeps your DDL unchanged. | no | open |
| D-03 | What happens to registered students who never checked in? | The reports only set `ATTENDED`. Without a rule their status stays `REGISTERED` forever. | (a) set `ABSENT` on finalize; (b) leave as is | **(a) set `ABSENT` on finalize**, inside the same transaction. | no | open |
| D-04 | Check-in time window | `verifyAgainstRoster` marks check-ins outside [start, end] as unmatched, but admins start sessions a bit early. | grace minutes | **15 minutes** either side (`CHECKIN_GRACE_MINUTES`). | no | open |
| D-05 | Database hosting | The report lists MySQL and Supabase; the DDL is PostgreSQL. | local Docker Postgres vs Supabase | **Local Docker Postgres.** Supabase later by changing `DATABASE_URL`. You need to create the Supabase project yourself if you want it. | no | open |
| D-06 | "Real-time" attendance panel | Needs a mechanism. | polling vs server-sent events vs websockets | **Polling every 5 s** (`ATTENDANCE_POLL_SECONDS`). SSE is a stretch. | no | open |
| D-07 | Student login credential | "Log in" is required by the reports but the credential is unspecified. | e-mail + password; NIM + password; SSO | **E-mail + password**, account activated from an existing `Student` row by e-mail. | no | open |
| D-08 | Notifications | Reports say "confirmation or error notification". | in-app only vs e-mail | **In-app messages only.** No SMTP in MVP. | no | open |
| D-09 | Material storage | Needed for UC-SP-05. | local disk vs Supabase Storage vs external links | **Local disk** (`UPLOAD_DIR`) behind `MaterialStorage`. | no | open |
| D-10 | Which user stories are final? | Your notes say the story set was revised (12); the Modul I document shows 7 for SP. | | **DESCRIPTION §6** (7 from the report + 5 added). If your final set differs, paste it in `docs/USER_STORIES.md`. | no | open |
| D-11 | Admin accounts | Who creates them? | seed script vs admin UI | **Seed script** (`db/seed`). No admin self-signup. | no | open |
| D-12 | Capacity limits / waitlist | Not in the reports. | | **Out of scope.** | no | decided |

---

## B. Inconsistencies found in your reports (and how this build handles them)

| ID | Where | Problem | Impact | **Resolution in this build** | Report action for you | Status |
|---|---|---|---|---|---|---|
| B-01 | UC-SP-02/04 vs SC09/SC10, UI01/UI03 | The use cases say the student is **logged in**, but the code identifies the student by a **NIM typed into a form**, with no authentication. Anyone could register or check in any NIM. | Security hole; contradicts the "log in" analysis in Modul I. | NIM is taken from the signed-in user (`resolveStudent`). Controller signatures unchanged. | Update SC09/SC10 and UI01/UI03, add UC-SP-01 to the traceability table. | open |
| B-02 | Traceability (Modul IV §4.4) | UC-SP-01, 03, 05, 06 show `-` for SD, CD and code. STD-UR-05 / STD-FR-05 have **no** implementation. | Gaps in coverage. | Implemented in P2, P3, P4, P6. SD-SP-04…06 drafted in DESCRIPTION §11. | Draw SD-SP-04…06; add CD for them; write PC-SP-08…22. | open |
| B-03 | Modul III §3.5 PDM vs Modul IV §4.1 DDL (assistant's comment #8) | PDM still uses MySQL types, lacks `Admin`, has `Attendance.status` as `RegistrationStatus`, and `verifiedBy` as NOT NULL without FK. DDL is correct. | Report documents disagree. | **DDL is the source of truth.** | Update the PDM and the "Hubungan Antar Kelas" table to the DDL. | open |
| B-04 | DDL03 `Registration.status` | Column is nullable with no default. | Rows with `NULL` status. | `NOT NULL DEFAULT 'REGISTERED'`. | Update DDL03 and PDM. | fixed in DESCRIPTION |
| B-05 | SC03 `VerificationController` | `requestPresentList` calls `verifyAgainstRoster(presentRecords, roster)` but the method takes a third `workshop` argument and reads `workshop.startTime` → **TypeError**. The excerpt also never assigns `this.matchedList` / `this.unmatchedList` and is missing its closing brace before `updateEntry`. | Verification panel crashes. | Fixed version in DESCRIPTION §17.6. | Fix SC03; update PC-SP-05, which has no time-window check although the code does. | fixed in DESCRIPTION |
| B-06 | DDL04 `Admin.id` | `INT NOT NULL PRIMARY KEY` with no sequence, so inserts need manual ids. | Awkward seeding. | `SERIAL`. | Update DDL04 and PDM. | fixed in DESCRIPTION |
| B-07 | Assistant's comment #18 | Route adapters (SC09–SC11) are not in the class diagram; traceability table rows 9–11 are unchecked. | Report gap. | Route adapters kept thin; documented as the HTTP layer in DESCRIPTION §12.1. | Add them to the class diagram or the module architecture. | open |
| B-08 | PC-SP-03 / SC02 | When the session is not ongoing the controller returns `null` and the route answers `409 SESSION_NOT_ONGOING`, but the use case has no such alternative flow. | Undocumented behavior. | Explicit error code `SESSION_NOT_ONGOING` and UC-SP-04 Alt 3. | Add the alternative flow to UC-SP-04 / AD-SP-02. | fixed in DESCRIPTION |
| B-09 | Naming | Column names are unquoted camelCase, which PostgreSQL folds to lowercase. Code works only because models alias on read. | Easy to break by accident. | Rule 5 in `MASTER_PROMPT.md`: alias on read, do not quote in DDL. | none | decided |
| B-10 | Material tables | The SP PDM has no table for workshop materials, although UC-SP-05 needs one. | UC-SP-05 has nothing to store. | New `WorkshopMaterial` table owned by SP. | Add the table to the PDM and domain model. | open |
| B-11 | Lecturer rules (from your notes) | Domain model = class names only; use case diagram shows only user actions; no activity/DFD/conceptual model in Bab 3; user stories contain nothing technical. | Report grading. | DESCRIPTION follows them in the text; code obviously holds technical detail. | Keep those rules when copying diagrams into the report. | decided |

---

## C. Risks

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| R-01 | Token budget runs out mid-phase | High | Lost context | Session protocol: update `PROGRESS.md` + SITREP at the end of every session; small vertical slices; commit often. | agent |
| R-02 | Scope grows beyond MVP | Medium | Nothing finished | MVP cut line P0–P6; `MASTER_PROMPT.md` rule 19. | human + agent |
| R-03 | Merge with SIKOM breaks on naming or auth | Medium | Rework | Merge seams (DESCRIPTION §1.4), merge checklist (§19). | agent |
| R-04 | Concurrent check-ins / registrations create duplicates | Low (DB constraints) | Data quality | `UNIQUE` constraints + tests T-REG-04. | agent |
| R-05 | Real student data leaks into the repo | Low | Privacy | Fictional seed only; `.gitignore` for `uploads/` and `.env`. | human |
| R-06 | Skill/Kilo directory conventions differ between Kilo versions | Medium | Skills not loaded | See `INSTRUCTIONS.md` §3; prefer `.agents/skills/`. | human |
| R-07 | Time-zone confusion in session windows | Medium | Wrong matching | Store `TIMESTAMPTZ`, display in `Asia/Jakarta`, test with fixed `Clock`. | agent |
| R-08 | Report and code drift after changes | High | Inconsistent submission | `docs/REPORT_DELTA.md` in P10. | agent |

---

## D. Environment blockers (things only you can do)

| ID | Need | Needed by | Status |
|---|---|---|---|
| E-01 | Node 20+, npm, Git, Docker Desktop installed | P0 | open |
| E-02 | Kilo Code installed and a model/provider configured | P0 | open |
| E-03 | (Optional) Supabase project and connection string | only if D-05 changes | open |
| E-04 | (Optional) Git remote for the repo | P0 | open |

---

## E. Template for new entries (agent copies this)

```
| ID | <Decision or problem> | <why it matters> | <options> | **Default:** <what you will do until told otherwise> | blocking: yes/no | open |
```
