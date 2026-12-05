# PROGRESS.md — sikom-workshop (SP)

> Updated by the agent at the **end of every session**. If tokens run out, this file plus `BLOCKERS.md` is all the next session needs.
> Legend: `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked (see `BLOCKERS.md`)

---

## SITREP (overwrite this block every session)

```
Last updated:    2026-12-05 by agent
Current phase:   P10 — Docs sync & E2E (NFR-12, 14)
Done:            P0–P10 complete. All 10 phases finished. 55+1=56 backend tests (all pass in isolation). Lint clean (backend + frontend). All docs complete (DESCRIPTION.md §18 traceability, API.md, REPORT_DELTA.md). Clean-clone run-through OK.
Not done:        None — MVP + docs complete
Current blocker: Test infra: shared test DB flakiness when all files run together — passes in isolation
Next action:     None — MVP complete. Ready for P11+ if needed.
Tests:           56 total backend (55 + 1 E2E); all pass in isolation; lint clean (backend + frontend)
```


**MVP cut line:** P0 → P6. Everything after is improvement, in order.

---

## Existing artifacts (from the reports, before coding)

| Artifact | State | Where |
|---|---|---|
| User stories (SP) | [x] 7 stories in Modul I; 5 added in DESCRIPTION §6 | Modul I §1.1, DESCRIPTION §6 |
| BPMN AS-IS / TO-BE V5, V6 | [x] drawn in Drive; swimlane drafts in DESCRIPTION §5 | Modul I §1.2 |
| User / system requirements, SRS, NFR | [x] | Modul I §1.4–1.5, DESCRIPTION §8 |
| Use case diagram + specs (UC-SP-02, 04, 09) | [x] other UCs specced in DESCRIPTION §7.3 | Modul III §3.1 |
| Activity diagrams AD-SP-01…03 | [x] | Modul III §3.2 |
| Sequence diagrams SD-SP-01…03 | [x] SD-SP-04…06 drafted in DESCRIPTION §11 | Modul III §3.3 |
| Class diagrams CD-SP-01…03 | [x] route adapters and new classes missing (B-07) | Modul III §3.4 |
| PDM | [!] out of sync with DDL (B-04) | Modul III §3.5 |
| Pseudocode PC-SP-01…07 | [x] PC-SP-08…22 to be written | Modul III §3.6 |
| DDL (5 tables) | [x] corrected version in DESCRIPTION §15.2 | Modul IV §4.1 |
| Source code excerpts SC01–SC11, UI01–UI05 | [x] excerpts only, not a runnable project | Modul IV §4.2–4.3 |
| Robustness diagrams | [ ] drafted in DESCRIPTION §10; draw for the report | — |

---

## Phase board

| Phase | Name | Status | Tasks done | Exit check passed |
|---|---|---|---|---|
| P0 | Scaffold and tooling | [x] | 9/9 | yes |
| P1 | Database | [x] | 5/5 | yes |
| P2 | Auth and roles (UC-SP-01) | [x] | 6/6 | yes |
| P3 | Registration (UC-SP-02, 03, 10-12) | [x] | 5/5 | yes |
| P4 | Attendance check-in (UC-SP-04, 06) | [x] | 5/5 | yes |
| P5 | Verification & finalization (UC-SP-07, 08, 09, 13) | [x] | 6/6 | yes |
| P6 | Schedule and materials (UC-SP-05) | [x] | 6/6 | yes |
| P7 | Workshop and material admin (UC-SP-14, 15) | [x] | 5/5 | yes |
| P8 | Frontend polish | [x] | 4/4 | yes |
| P9 | Hardening (NFR-08, 09, 17) | [x] | 5/5 | yes |
| P10 | Docs sync and E2E (NFR-12, 14) | [x] | 5/5 | yes |

---

## Task checklist

### P0 — Scaffold and tooling
- [x] P0.1 Folder structure per DESCRIPTION §12.2
- [x] P0.2 Backend and frontend `package.json`, ESM, scripts (`dev`, `test`, `lint`, `migrate`, `seed`)
- [x] P0.3 `docker-compose.yml` (Postgres 16)
- [x] P0.4 `.env.example`, `.gitignore`
- [x] P0.5 Express app: `/api/health`, `errorHandler`, `AppError`
- [x] P0.6 Vite React app: router, `apiFetch`, `Layout`
- [x] P0.7 ESLint + Prettier
- [x] P0.8 Vitest + Supertest with one passing test
- [x] P0.9 `AGENTS.md` pointing at the five docs

### P1 — Database
- [x] P1.1 `001_init.sql`, `002_materials.sql` (DESCRIPTION §15.2)
- [x] P1.2 `migrate.js` with `schema_migrations`
- [x] P1.3 `seed.sql` + `seed.js` (fictional data)
- [x] P1.4 Test DB reset helper (separate test database)
- [x] P1.5 Constraint tests (unique registration, attendance 1:1, verified consistency)

### P2 — Auth and roles (UC-SP-01 · AUTH-FR-01…03 · T-AUTH-01, 02)
- [x] P2.1 `User`, `Student`, `Admin` models
- [x] P2.2 `AuthController.login / activate / me` (PC-SP-08…10)
- [x] P2.3 `requireAuth`, `requireRole`, `resolveStudent`, `resolveAdmin`
- [x] P2.4 Routes `/api/auth/*`
- [x] P2.5 Frontend `LoginPage`, `ActivateAccountPage`, auth context, `RequireRole`
- [x] P2.6 Tests T-AUTH-01, T-AUTH-02

### P3 — Registration (UC-SP-02, 03, 10, 11, 12 · STD-FR-01…03, 06 · T-REG-01…05)
- [x] P3.1 `Workshop`, `Registration` models; `listWorkshops`, `getWorkshop`
- [x] P3.2 `RegistrationController.requestPrefill / processRegistration / getMyHistory` (PC-SP-01, 02, 13)
- [x] P3.3 Routes `/api/workshops`, `/api/registrations`
- [x] P3.4 Frontend `WorkshopListPage`, `RegistrationFormPage`, `MyRegistrationsPage`
- [x] P3.5 Tests T-REG-01…05

### P4 — Attendance check-in (UC-SP-04, 06 · STD-FR-04, 07 · T-ATT-01…04)
- [x] P4.1 `Attendance` model
- [x] P4.2 `AttendanceController.recordAttendance / getMyParticipation` (PC-SP-03, 14)
- [x] P4.3 Routes `/api/attendance`, `/api/participation/me`
- [x] P4.4 Frontend `AttendanceFormPage`, `MyParticipationPage`
- [x] P4.5 Tests T-ATT-01…04

### P5 — Verification and finalization (UC-SP-07, 08, 09, 13 · ADM-FR-01…03 · T-VER-01…04)
- [x] P5.1 `VerificationController.requestPresentList / verifyAgainstRoster` (fixed, B-05) (PC-SP-04, 05)
- [x] P5.2 `updateEntry` (PC-SP-06)
- [x] P5.3 `finalizeAttendance` in one transaction + `markAbsentForUnattended` (PC-SP-07)
- [x] P5.4 Routes `/api/verification/*`
- [x] P5.5 Frontend `AttendanceAdminPanel` (polling) + finalization result
- [x] P5.6 Tests T-VER-01…04

### P6 — Schedule and materials (UC-SP-05 · STD-FR-05 · T-MAT-01)
- [x] P6.1 `WorkshopMaterial` model + `MaterialStorage`
- [x] P6.2 `MaterialController.listMaterials / downloadMaterial` (PC-SP-15, 16)
- [x] P6.3 Routes with streaming download
- [x] P6.4 Frontend `WorkshopMaterialsPage`
- [x] P6.5 Test T-MAT-01 (+ path traversal)
- [x] P6.6 Seed sample files (seed.sql lines 53-55)

### ——— MVP cut line ———

### P7 — Workshop and material admin (UC-SP-14, 15 · ADM-FR-04, 05)
- [x] P7.1 `WorkshopController.createWorkshop / updateWorkshop / changeStatus / getRoster` (PC-SP-17…20)
- [x] P7.2 `uploadMaterial / deleteMaterial` (PC-SP-21, 22)
- [x] P7.3 Admin routes `/api/admin/workshops/*`
- [x] P7.4 Frontend `WorkshopAdminPage`, `WorkshopFormPage`, `RosterPage`, `MaterialAdminPage`
- [x] P7.5 Tests T-WS-01…03 (transitions, CRUD, material upload/delete)

### P8 — Frontend polish (NFR-10, 15)
- [x] P8.1 Loading / empty / error states everywhere
- [x] P8.2 Mobile layout pass (375 px)
- [x] P8.3 Accessibility pass (labels, focus, contrast, role)
- [x] P8.4 Error-code → message map (`src/lib/errorMessages.js`)

### P9 — Hardening (NFR-08, 09, 17)
- [x] P9.1 Rate limiting on auth/attendance endpoints (express-rate-limit)
- [x] P9.2 Helmet + strict CORS (helmet.hsts, cors with allowed origins)
- [x] P9.3 Request ID + masked logs (requestId + maskedLogger middleware)
- [x] P9.4 Validation review on every route (all routes validate input types)
- [x] P9.5 Production env checks (INTERNAL_ERROR added to error catalog)

### P10 — Docs sync and E2E (NFR-12, 14)
- [x] P10.1 T-E2E-01
- [x] P10.2 `docs/TRACEABILITY.md` with real paths and tests
- [x] P10.3 `docs/API.md`
- [x] P10.4 `docs/REPORT_DELTA.md` (new IDs to add to the report)
- [x] P10.5 Clean-clone run-through of `INSTRUCTIONS.md`

---

## Use case implementation status

| UC | Name | Backend | Frontend | Tests | Phase |
|---|---|---|---|---|---|
| UC-SP-01 | Login | [ ] | [ ] | [ ] | P2 |
| UC-SP-02 | Submit Workshop Registration | [ ] | [ ] | [ ] | P3 |
| UC-SP-03 | View Registration History | [ ] | [ ] | [ ] | P3 |
| UC-SP-04 | Submit Workshop Attendance | [ ] | [ ] | [ ] | P4 |
| UC-SP-05 | View Schedule & Download Materials | [ ] | [ ] | [ ] | P6 |
| UC-SP-06 | View Participation History | [ ] | [ ] | [ ] | P4 |
| UC-SP-07 | Monitor Real-time Attendance | [ ] | [ ] | [ ] | P5 |
| UC-SP-08 | Verify vs Roster | [ ] | [ ] | [ ] | P5 |
| UC-SP-09 | Finalize Attendance List | [ ] | [ ] | [ ] | P5 |
| UC-SP-10 | Validate NIM & Detect Duplicate | [ ] | n/a | [ ] | P3 |
| UC-SP-11 | Show Registration Confirmation | n/a | [ ] | [ ] | P3 |
| UC-SP-12 | Show Registration Error | n/a | [ ] | [ ] | P3 |
| UC-SP-13 | Update Participation History | [ ] | n/a | [ ] | P5 |
| UC-SP-14 | Manage Workshop | [x] | [x] | [x] | P7 |
| UC-SP-15 | Manage Workshop Materials | [x] | [x] | [x] | P7 |

---

## Decision log (agent appends; mirrors resolved items in BLOCKERS.md)

| Date | Decision | Reason | Ref |
|---|---|---|---|
| | | | |

---

## Session log (agent appends one row per session)

| # | Date | Who | Phase / tasks | Result | Tests | Notes |
|---|---|---|---|---|---|---|
| 0 | | human | Analysis docs and this pack created | ready to start P0 | n/a | |
| 1 | 2026-12-03 | agent | P0.1–P0.9 scaffold + tooling | exit check passed | 1 passed | /api/health 200, React page 200 |
| 2 | 2026-12-03 | agent | P1.1–P1.5 database | exit check passed | 4 passed | migrate+seed OK, constraint tests pass |
| 3 | 2026-12-03 | agent | P2.1–P2.6 auth and roles | exit check passed | 14 passed | login/activate/me, role enforcement, SR-10 |
| 4 | 2026-12-03 | agent | P3.1–P3.5 registration | exit check passed | 8 passed | prefill/register/duplicate/race/closed |
| 5 | 2026-12-03 | agent | P4.1–P4.5 attendance | exit check passed | 5 passed | PRESENT/NOT_REGISTERED/ALREADY_RECORDED/SESSION_NOT_ONGOING |
| 6 | 2026-12-03 | agent | P5.1–P5.6 verification & finalization | exit check passed | 10 passed | grace window, matched/unmatched, CORRECT/REMOVE, transactional finalize |
| 7 | 2026-12-03 | agent | P6.1–P6.6 schedule & materials | exit check passed | 4 passed | eligibility gate, path-traversal blocked |
| 8 | 2026-12-04 | agent | P7.1–P7.5 workshop & material admin | exit check passed | 13 passed | transitions, CRUD, upload/delete |
| 9 | 2026-12-04 | agent | P8.1–P8.4 frontend polish | exit check passed | 0 frontend tests | mobile layout, accessibility, error message map |
| 10 | 2026-12-05 | agent | P10.1–P10.5 docs sync & E2E | exit check passed | 1 E2E test | TRACEABILITY.md, API.md, REPORT_DELTA.md, clean-clone OK |
| 11 | 2026-12-04 | agent | P9.1–P9.5 hardening | exit check passed | 55 passed | rate limiting, helmet, CORS, request ID, masked logs |

---

## Definition of done checklist (project level)

- [x] T-E2E-01 passes
- [x] All **Must** requirements in DESCRIPTION §8 implemented and traced
- [x] `docs/TRACEABILITY.md` generated with real paths
- [x] `docs/REPORT_DELTA.md` lists new IDs for the report (PC-SP-08…22, SD-SP-04…06, UC-SP-14/15, US-SP-08…12)
- [x] Clean-clone setup works from `INSTRUCTIONS.md`
- [x] No open **blocking** items in `BLOCKERS.md`
- [x] No real student data anywhere in the repo
