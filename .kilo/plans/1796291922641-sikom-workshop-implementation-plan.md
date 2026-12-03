# sikom-workshop Implementation Plan

## B1. Restatement

**System**: `sikom-workshop` is a standalone web application implementing the SP (Workshop) part of the BCC Integrated Information System at FILKOM UB. It provides centralized workshop registration, attendance check-in, verification/finalization, and schedule/material distribution.

**Actors**: 
- **STD** (FILKOM Student): Registers, checks in, views history/materials
- **PAR** (Workshop Participant): Specialization of STD with confirmed registration
- **ADM** (Workshop Admin/Talent Development): Manages workshops, monitors attendance, verifies/finalizes
- **SYS** (System): Validates NIM, detects duplicates, matches roster, writes history, serves files

**Business Processes**:
1. **Registration**: Student signs in → opens workshop → pre-filled form → submits → system validates NIM/duplicate → stores registration → shows confirmation
2. **Attendance & Material Distribution**: Admin starts session → student checks in during ONGOING → admin monitors live → verifies against roster with grace window → corrects/removes unmatched → finalizes → updates participation history → students download materials

**Workshop Status Meanings**:
- `REGISTRATION_OPEN`: Students can register, no check-in, no finalize, materials per D-01
- `REGISTRATION_CLOSED`: No registration, no check-in, no finalize, materials per D-01
- `ONGOING`: No registration, **check-in allowed**, no finalize, materials per D-01
- `ENDED`: No registration, no check-in, **finalize allowed (once)**, materials per D-01

## B2. Understanding Checks

1. **Student NIM source**: From the signed-in user via `resolveStudent` middleware mapping `users.email` → `Student.email` (SR-10, B-01). Never from request body/query.

2. **Matched vs unmatched check-in**: Matched = NIM on roster **AND** check-in within `[startTime - grace, endTime + grace]` (15 min default). Everything else is unmatched (UC-SP-08, D-04, B-05).

3. **`finalizeAttendance` requirements**: Workshop must be `ENDED`, no unmatched entries, not already finalized. Writes: marks attendance records `isVerified=true` with `verifiedBy`/`verifiedAt`, sets registered students' status to `ATTENDED`, sets non-attended to `ABSENT` (all in one transaction) (UC-SP-09/13, D-03, NFR-11).

4. **Duplicate prevention**: Database-level `UNIQUE(studentNim, workshopId)` constraint on Registration table + application check. Concurrent requests: catch Postgres `23505` and map to `DUPLICATE` error (SR-08, Rule 7).

5. **Material download eligibility**: Configured by `MATERIAL_ACCESS_MODE` env var: `registered` (default) = any registered student; `attended` = only `ATTENDED` status (D-01).

6. **Column aliasing**: PostgreSQL folds unquoted camelCase to lowercase. Models alias on read: `SELECT fullName AS "fullName"` to preserve casing in JSON (B-09, Rule 5).

7. **Error codes**: Only codes from §13.3 catalog. Response shape: `{ "message": "<ERROR_CODE>" }` with appropriate HTTP status mapping.

8. **SQL layers**: Only `models/` may contain SQL. Routes/controllers/middleware must not touch `req`/`res` directly for business logic. Routes parse input → call controller → translate result to HTTP (§12.1, Rule 1).

## B3. Inconsistency Review

**None found beyond B-01…B-11**. All documented inconsistencies have resolutions in BLOCKERS.md with defaults.

## B4. Phase Plan

### P0 — Scaffold and tooling [MVP]
**Tasks**: P0.1-P0.9
**Files**: 
- Folder structure per §12.2
- `backend/package.json`, `frontend/package.json` with ESM, scripts
- `docker-compose.yml` (Postgres 16)
- `.env.example`, `.gitignore`
- Express app: `/api/health`, `errorHandler`, `AppError`
- Vite React: router, `apiFetch`, `Layout`
- ESLint + Prettier
- Vitest + Supertest with passing test
- `AGENTS.md`
**Tests first**: Health endpoint test, trivial React render test
**Exit check**: `docker compose up -d`, `npm test` green, `/api/health` + React page served

### P1 — Database [MVP]
**Tasks**: P1.1-P1.5
**Files**:
- `db/migrations/001_init.sql`, `002_materials.sql` (from §15.2)
- `db/scripts/migrate.js` with `schema_migrations` table
- `db/seed/seed.sql` + `seed.js` (30 students, 2 admins, 4 workshops, sample data)
- Test DB reset helper (separate test database)
- Constraint tests (unique registration, attendance 1:1, verified consistency)
**Tests first**: Migration applies cleanly, seed loads, constraint violations return expected errors
**Exit check**: Migrate+seed on fresh DB succeeds; constraint tests pass

### P2 — Auth and roles (UC-SP-01) [MVP]
**Tasks**: P2.1-P2.6
**Files**:
- Models: `User`, `Student`, `Admin`
- `AuthController.login/activate/me` (PC-SP-08/09/10)
- Middleware: `requireAuth`, `requireRole`, `resolveStudent`, `resolveAdmin`
- Routes: `/api/auth/*`
- Frontend: `LoginPage`, `ActivateAccountPage`, auth context, `RequireRole`
- Tests: T-AUTH-01, T-AUTH-02
**Tests first**: Login/activate/me flows, role-based access, SR-10 enforcement
**Exit check**: Student/admin sign in; student token gets 403 on `/api/verification/*`

### P3 — Registration (UC-SP-02,03,10-12) [MVP]
**Tasks**: P3.1-P3.5
**Files**:
- Models: `Workshop`, `Registration` with `listWorkshops`, `getWorkshop`
- `RegistrationController.requestPrefill/processRegistration/getMyHistory` (PC-SP-01,02,13)
- Routes: `/api/workshops`, `/api/registrations`
- Frontend: `WorkshopListPage`, `RegistrationFormPage`, `MyRegistrationsPage`
- Tests: T-REG-01…05
**Tests first**: Pre-fill, register (201), duplicate (409), closed (409), concurrent → one row
**Exit check**: Register once → 201; again → 409 DUPLICATE; parallel → one row

### P4 — Attendance check-in (UC-SP-04,06) [MVP]
**Tasks**: P4.1-P4.5
**Files**:
- Model: `Attendance`
- `AttendanceController.recordAttendance/getMyParticipation` (PC-SP-03,14)
- Routes: `/api/attendance`, `/api/participation/me`
- Frontend: `AttendanceFormPage`, `MyParticipationPage`
- Tests: T-ATT-01…04
**Tests first**: Check-in (PRESENT), not registered (404), already recorded (409), not ongoing (409)
**Exit check**: Check-in works only for ONGOING + registered; second tap → ALREADY_RECORDED

### P5 — Verification and finalization (UC-SP-07-09,13) [MVP]
**Tasks**: P5.1-P5.6
**Files**:
- `VerificationController.requestPresentList/verifyAgainstRoster` (fixed, PC-SP-04,05)
- `updateEntry` (PC-SP-06)
- `finalizeAttendance` in one transaction + `markAbsentForUnattended` (PC-SP-07)
- Routes: `/api/verification/*`
- Frontend: `AttendanceAdminPanel` (polling) + result screen
- Tests: T-VER-01…04
**Tests first**: Matched/unmatched split with grace, CORRECT/REMOVE, finalize blocked by unmatched/not ended/already finalized, atomic finalize writes verifiedBy/At + ATTENDED/ABSENT
**Exit check**: Full flow on seed data: unmatched appears → correctable → finalize succeeds once → second finalize → ALREADY_FINALIZED → history shows ATTENDED

### P6 — Schedule and materials (UC-SP-05) [MVP]
**Tasks**: P6.1-P6.6
**Files**:
- `WorkshopMaterial` model + `MaterialStorage` (local disk)
- `MaterialController.listMaterials/downloadMaterial` (PC-SP-15,16) with eligibility gate
- Routes with streaming download
- Frontend: `WorkshopMaterialsPage`
- Test: T-MAT-01 (+ path traversal)
- Seed sample files
**Tests first**: Eligible download, non-registered 403, path traversal rejected
**Exit check**: Eligible student downloads; non-registered 403; `../` rejected

### P7-P10 — Post-MVP (one line each)
- **P7**: Workshop/material admin (create/edit/status transitions, upload/delete materials, admin UI)
- **P8**: Frontend polish (loading/empty/error states, mobile 375px, accessibility, error message map)
- **P9**: Hardening (rate limiting, helmet/CORS, request ID + masked logs, validation review, prod env checks)
- **P10**: E2E test, traceability docs, API docs, REPORT_DELTA.md, clean-clone verification

**Riskiest Phase**: **P5 (Verification and finalization)** — Complex transaction logic with multiple failure modes (unmatched entries, race conditions, atomic rollback requirements), strict NFR-11 compliance, and the fixed `verifyAgainstRoster` logic from B-05 must be implemented correctly.

## B5. Token Plan

- Read only required sections of DESCRIPTION.md per task (not whole file)
- Work one vertical slice at a time (DB → model → controller → route → frontend → test)
- Commit after each slice with conventional message
- Update `PROGRESS.md` at every phase end (not just session end)
- Use `git status` and test runs to verify real state vs checkboxes
- Stop starting new work when context nears limit; run end-of-session steps

## B6. Questions for Human

**None** — All blocking decisions have defaults in BLOCKERS.md. No credentials needed (local Docker Postgres). No destructive actions required.

---

**Plan ready. Reply GO P0 to start execution.**