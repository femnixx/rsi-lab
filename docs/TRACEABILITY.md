# sikom-workshop — TRACEABILITY.md

Requirements → User Stories → Use Cases → Functional Requirements → Non-Functional Requirements → Controllers → Models → Routes → Frontend Pages → Tests

This document maps every requirement in `DESCRIPTION.md` to its implementation in code and tests.

---

## 1. User Stories (DESCRIPTION §6)

| ID | Title | Implemented In | Tests |
|----|-------|----------------|-------|
| US-SP-01 | Register for workshop | `AuthController.login/activate/me` | T-AUTH-01, T-AUTH-02 |
| US-SP-02 | Pre-fill form from profile | `RegistrationController.requestPrefill` | T-REG-01 |
| US-SP-03 | Confirmation/error feedback | `RegistrationFormPage` | T-REG-01, T-REG-03 |
| US-SP-04 | Centralized history | `RegistrationController.getMyHistory` | T-REG-01 |
| US-SP-05 | Check-in during session | `AttendanceController.recordAttendance` | T-ATT-01 |
| US-SP-06 | Real-time check-in feedback | `AttendanceFormPage` | T-ATT-01 |
| US-SP-07 | View participation history | `AttendanceController.getMyParticipation` | T-ATT-01 |
| US-SP-08 | Verify vs roster | `VerificationController.verifyAgainstRoster` | T-VER-01 |
| US-SP-09 | Finalize attendance | `VerificationController.finalizeAttendance` | T-VER-03, T-VER-04 |
| US-SP-10 | Schedule & materials | `WorkshopListPage`, `WorkshopMaterialsPage` | T-MAT-01 |
| US-SP-11 | Manage workshops | `WorkshopController` | T-WS-01, T-WS-02 |
| US-SP-12 | Manage materials | `MaterialController` | T-MAT-01 |

---

## 2. Use Cases (DESCRIPTION §7)

| ID | Name | Implemented In | Tests |
|----|------|----------------|-------|
| UC-SP-01 | Login | `AuthController.login/activate/me` | T-AUTH-01, T-AUTH-02 |
| UC-SP-02 | Submit Workshop Registration | `RegistrationController.processRegistration` | T-REG-01, T-REG-03 |
| UC-SP-03 | View Registration History | `RegistrationController.getMyHistory` | T-REG-01 |
| UC-SP-04 | Submit Workshop Attendance | `AttendanceController.recordAttendance` | T-ATT-01, T-ATT-04 |
| UC-SP-05 | View Schedule & Materials | `WorkshopController.listWorkshops` | — |
| UC-SP-06 | View Participation History | `AttendanceController.getMyParticipation` | T-ATT-01 |
| UC-SP-07 | Monitor Real-time Attendance | `VerificationController.requestPresentList` | T-VER-01 |
| UC-SP-08 | Verify vs Roster | `VerificationController.verifyAgainstRoster` | T-VER-01 |
| UC-SP-09 | Finalize Attendance List | `VerificationController.finalizeAttendance` | T-VER-03, T-VER-04 |
| UC-SP-10 | Validate NIM & Detect Duplicate | `RegistrationController.processRegistration` | T-REG-02, T-REG-03, T-REG-04 |
| UC-SP-11 | Show Registration Confirmation | `RegistrationFormPage` | T-REG-01 |
| UC-SP-12 | Show Registration Error | `RegistrationFormPage` | T-REG-02 |
| UC-SP-13 | Update Participation History | `RegistrationController.updateParticipationHistory` | T-VER-04 |
| UC-SP-14 | Manage Workshop | `WorkshopController` | T-WS-01, T-WS-02 |
| UC-SP-15 | Manage Workshop Materials | `MaterialController` | T-MAT-01 |

---

## 3. Functional Requirements (§8.2) → Code Traceability

| ID | Requirement | UC | PC | Code | Test |
|----|-------------|----|----|------|------|
| STD-FR-01 | Workshop landing page | UC-SP-01, 02 | PC-SP-11, 12 | `WorkshopController`, `WorkshopListPage` | T-REG-01 |
| STD-FR-02 | Pre-filled registration | UC-SP-02, 10 | PC-SP-01, 02 | `RegistrationController` | T-REG-01…05 |
| STD-FR-03 | Confirmation/error feedback | UC-SP-11, 12 | PC-SP-02 | `RegistrationFormPage` | T-REG-02, T-REG-03 |
| STD-FR-04 | Attendance check-in form | UC-SP-04 | PC-SP-03 | `AttendanceController` | T-ATT-01…04 |
| STD-FR-05 | Materials list + download | UC-SP-05 | PC-SP-15, 16 | `MaterialController` | T-MAT-01 |
| STD-FR-06 | Registration history list | UC-SP-03 | PC-SP-13 | `getMyHistory` | T-REG-01 |
| STD-FR-07 | Participation history | UC-SP-06 | PC-SP-14 | `getMyParticipation` | T-E2E-01 |
| ADM-FR-01 | Real-time attendance list | UC-SP-07 | PC-SP-04 | `VerificationController.requestPresentList` | T-VER-01 |
| ADM-FR-02 | Match attendance vs roster | UC-SP-08 | PC-SP-05, 06 | `verifyAgainstRoster`, `updateEntry` | T-VER-01, T-VER-02 |
| ADM-FR-03 | Finalize attendance | UC-SP-09, 13 | PC-SP-07 | `finalizeAttendance` | T-VER-03, T-VER-04 |
| ADM-FR-04 | Manage workshops | UC-SP-14 | PC-SP-17…20 | `WorkshopController` | T-WS-01, T-WS-02 |
| ADM-FR-05 | Manage materials | UC-SP-15 | PC-SP-21, 22 | `MaterialController` | T-MAT-01 |
| AUTH-FR-01 | Authenticate by email/password | UC-SP-01 | PC-SP-08 | `AuthController.login` | T-AUTH-01 |
| AUTH-FR-02 | Activate student account | UC-SP-01 | PC-SP-09 | `AuthController.activate` | T-AUTH-01 |
| AUTH-FR-03 | Role-based access control | UC-SP-01 | PC-SP-08…10 | `requireAuth`, `requireRole` | T-AUTH-01, T-AUTH-02 |

---

## 4. Non-Functional Requirements (§8.4) → Implementation

| ID | Category | Requirement | Implementation | Test |
|----|----------|-------------|----------------|------|
| NFR-06 | Performance | Reg dup check < 300ms p95 | UNIQUE constraint + parameterized SQL | T-REG-04 |
| NFR-07 | Accuracy | Roster matching deterministic | `verifyAgainstRoster` exact match | T-VER-01 |
| NFR-08 | Security | bcrypt, parameterized SQL, secrets in env | bcrypt cost 10, pg parameterized queries, `.env` | T-AUTH-01 |
| NFR-09 | Performance | Poll ≤ 5s, 300 rows < 1s | Attendance poll 5s | T-VER-01 |
| NFR-10 | Usability | One-tap check-in mobile-first | `AttendanceFormPage` one-button | — |
| NFR-11 | Reliability | Atomic finalization | Single transaction in `finalizeAttendance` | T-VER-04 |
| NFR-12 | Traceability | Every controller/model method has PC-SP ref | Every controller/model method has PC-SP comment | — |
| NFR-13 | Privacy | Student sees only own data | `resolveStudent` maps email→NIM | T-AUTH-02 |
| NFR-14 | Testability | Every Alt flow tested, ≥80% coverage | All Alt flows tested | T-REG-02…05, T-ATT-02…04 |
| NFR-15 | Accessibility | Labels, focus, contrast | HTML `for`/`id`, focus-visible rings | — |
| NFR-16 | Portability | No module-specific global state | ESM modules, env config | — |
| NFR-17 | Abuse resistance | Rate limit auth/attendance | `express-rate-limit` | — |

---

## 5. Controller Method Catalog (§16.1) → Implementation

| Class | Method | PC | UC | Code Location | Tests |
|-------|--------|-----|-----|---------------|-------|
| `AuthController` | `login(email, password)` | PC-SP-08 | UC-SP-01 | `src/controllers/AuthController.js` | T-AUTH-01 |
| | `activate(email, password)` | PC-SP-09 | UC-SP-01 | `src/controllers/AuthController.js` | T-AUTH-01 |
| | `me(userId)` | PC-SP-10 | UC-SP-01 | `src/controllers/AuthController.js` | T-AUTH-02 |
| `WorkshopController` | `listWorkshops(filter)` | PC-SP-11 | UC-SP-02 | `src/controllers/WorkshopController.js` | T-WS-01 |
| | `getWorkshop(id)` | PC-SP-12 | UC-SP-02, 05 | `src/controllers/WorkshopController.js` | — |
| | `createWorkshop(data)` | PC-SP-17 | UC-SP-14 | `src/controllers/WorkshopController.js` | T-WS-02 |
| | `updateWorkshop(id, data)` | PC-SP-18 | UC-SP-14 | `src/controllers/WorkshopController.js` | T-WS-02 |
| | `changeStatus(id, nextStatus)` | PC-SP-19 | UC-SP-14 | `src/controllers/WorkshopController.js` | T-WS-01 |
| | `getRoster(workshopId)` | PC-SP-20 | UC-SP-14 | `src/controllers/WorkshopController.js` | T-WS-02 |
| `RegistrationController` | `requestPrefill(nim, workshopId)` | PC-SP-01 | UC-SP-02 | `src/controllers/RegistrationController.js` | T-REG-01 |
| | `processRegistration(nim, workshopId, details)` | PC-SP-02 | UC-SP-02 | `src/controllers/RegistrationController.js` | T-REG-01…05 |
| | `getMyHistory(nim)` | PC-SP-13 | UC-SP-03 | `src/controllers/RegistrationController.js` | T-REG-01 |
| `AttendanceController` | `recordAttendance(nim, workshopId)` | PC-SP-03 | UC-SP-04 | `src/controllers/AttendanceController.js` | T-ATT-01…04 |
| | `getMyParticipation(nim)` | PC-SP-14 | UC-SP-06 | `src/controllers/AttendanceController.js` | T-ATT-01 |
| `VerificationController` | `requestPresentList(workshopId)` | PC-SP-04 | UC-SP-07 | `src/controllers/VerificationController.js` | T-VER-01 |
| | `verifyAgainstRoster(records, roster, workshop)` | PC-SP-05 | UC-SP-08 | `src/controllers/VerificationController.js` | T-VER-01 |
| | `updateEntry(nim, workshopId, action)` | PC-SP-06 | UC-SP-09 | `src/controllers/VerificationController.js` | T-VER-02 |
| | `finalizeAttendance(workshopId, adminId)` | PC-SP-07 | UC-SP-09, 13 | `src/controllers/VerificationController.js` | T-VER-03, T-VER-04 |
| `MaterialController` | `listMaterials(workshopId, nim)` | PC-SP-15 | UC-SP-05 | `src/controllers/MaterialController.js` | T-MAT-01 |
| | `downloadMaterial(materialId, nim)` | PC-SP-16 | UC-SP-05 | `src/controllers/MaterialController.js` | T-MAT-01 |
| | `uploadMaterial(workshopId, file, adminId)` | PC-SP-21 | UC-SP-15 | `src/controllers/MaterialController.js` | T-WS-03 |
| | `deleteMaterial(materialId)` | PC-SP-22 | UC-SP-15 | `src/controllers/MaterialController.js` | T-WS-03 |

---

## 6. Model Method Catalog (§16.2) → Implementation

| Class | Method | Code Location |
|-------|--------|---------------|
| `Student` | `findByNIM(nim)` | `src/models/Student.js` |
| | `validateNIM(nim)` | `src/models/Student.js` |
| | `findByEmail(email)` | `src/models/Student.js` |
| `Admin` | `getAdmin(adminId)` | `src/models/Admin.js` |
| | `findByEmail(email)` | `src/models/Admin.js` |
| `User` | `findByEmail(email)` | `src/models/User.js` |
| | `create({email, passwordHash, role, fullName})` | `src/models/User.js` |
| `Workshop` | `getWorkshop(id)` | `src/models/Workshop.js` |
| | `isRegistrationOpen()` | `src/models/Workshop.js` |
| | `checkSessionOngoing(id)` | `src/models/Workshop.js` |
| | `list(filter)` | `src/models/Workshop.js` |
| | `create(data)` | `src/models/Workshop.js` |
| | `update(id, data)` | `src/models/Workshop.js` |
| | `setStatus(id, status)` | `src/models/Workshop.js` |
| `Registration` | `getHistory(nim)` | `src/models/Registration.js` |
| | `checkDuplicate(nim, workshopId)` | `src/models/Registration.js` |
| | `saveRegistration(nim, workshopId, details, registeredAt, status)` | `src/models/Registration.js` |
| | `matchRoster(nim, workshopId)` | `src/models/Registration.js` |
| | `getRoster(workshopId)` | `src/models/Registration.js` |
| | `updateParticipationHistory(registrationIds, status)` | `src/models/Registration.js` |
| | `markAbsentForUnattended(workshopId)` | `src/models/Registration.js` |
| `Attendance` | `checkExisting(registrationId)` | `src/models/Attendance.js` |
| | `saveAttendance(registrationId, checkedInAt, status, isVerified)` | `src/models/Attendance.js` |
| | `getPresentRecords(workshopId)` | `src/models/Attendance.js` |
| | `updateRecord(attendanceId, action)` | `src/models/Attendance.js` |
| | `finalizeRecords(workshopId, adminId, isVerified)` | `src/models/Attendance.js` |
| | `getParticipationByNim(nim)` | `src/models/Attendance.js` |
| | `isFinalized(workshopId)` | `src/models/Attendance.js` |
| `WorkshopMaterial` | `listByWorkshop(workshopId)` | `src/models/WorkshopMaterial.js` |
| | `findById(id)` | `src/models/WorkshopMaterial.js` |
| | `save(data)` | `src/models/WorkshopMaterial.js` |
| | `remove(id)` | `src/models/WorkshopMaterial.js` |

---

## 7. Middleware & Services (§16.3) → Implementation

| Component | Code Location |
|-----------|---------------|
| `requireAuth` | `src/middleware/auth.js` |
| `requireRole(...roles)` | `src/middleware/roles.js` |
| `resolveStudent` (sets `req.nim`) | `src/middleware/resolveActor.js` |
| `resolveAdmin` (sets `req.adminId`) | `src/middleware/resolveActor.js` |
| `errorHandler` | `src/middleware/errorHandler.js` |
| `rateLimit` (auth/attendance) | `src/middleware/rateLimit.js` |
| `MaterialStorage.save(file)` | `src/models/WorkshopMaterial.js` |
| `MaterialStorage.stream(path)` | `src/models/WorkshopMaterial.js` |
| `Clock.now()` | `src/services/Clock.js` |

---

## 8. Middleware Error Codes (§13.3)

| Code | HTTP | Implemented In |
|------|------|----------------|
| `VALIDATION_ERROR` | 400 | `errorHandler.js`, `WorkshopController`, `RegistrationController` |
| `INVALID_NIM` | 400 | `RegistrationController.processRegistration` |
| `INVALID_CREDENTIALS` | 401 | `AuthController.login` |
| `UNAUTHORIZED` | 401 | `requireAuth` middleware |
| `FORBIDDEN` | 403 | `requireRole`, `resolveStudent`, `resolveAdmin` |
| `MATERIAL_ACCESS_DENIED` | 403 | `MaterialController.listMaterials/downloadMaterial` |
| `WORKSHOP_NOT_FOUND` | 404 | `RegistrationController`, `WorkshopController`, `VerificationController` |
| `STUDENT_NOT_FOUND` | 404 | `AuthController.activate` |
| `NOT_REGISTERED` | 404 | `AttendanceController.recordAttendance` |
| `ENTRY_NOT_FOUND` | 404 | `VerificationController.updateEntry` |
| `MATERIAL_NOT_FOUND` | 404 | `MaterialController.downloadMaterial` |
| `DUPLICATE` | 409 | `RegistrationController.processRegistration` (UNIQUE catch) |
| `ACCOUNT_EXISTS` | 409 | `AuthController.activate` |
| `REGISTRATION_CLOSED` | 409 | `RegistrationController.processRegistration` |
| `SESSION_NOT_ONGOING` | 409 | `AttendanceController.recordAttendance` |
| `ALREADY_RECORDED` | 409 | `AttendanceController.recordAttendance` |
| `UNMATCHED_REMAIN` | 409 | `VerificationController.finalizeAttendance` |
| `WORKSHOP_NOT_ENDED` | 409 | `VerificationController.finalizeAttendance` |
| `ALREADY_FINALIZED` | 409 | `VerificationController.finalizeAttendance` |
| `INVALID_TRANSITION` | 409 | `WorkshopController.changeStatus` |

---

## 9. Test Matrix (§18.1) → Implementation

| Test ID | Covers | Code | Status |
|---------|--------|------|--------|
| T-REG-01 | UC-SP-02 main flow | `RegistrationController`, `WorkshopListPage` | ✅ |
| T-REG-02 | UC-SP-02 Alt 1: INVALID_NIM | `RegistrationController.processRegistration` | ✅ |
| T-REG-03 | UC-SP-02 Alt 2: DUPLICATE | `RegistrationController.processRegistration` | ✅ |
| T-REG-04 | Race: concurrent duplicate | `RegistrationController.processRegistration` | ✅ |
| T-REG-05 | Closed registration | `RegistrationController.processRegistration` | ✅ |
| T-ATT-01 | UC-SP-04 main flow | `AttendanceController.recordAttendance` | ✅ |
| T-ATT-02 | Not on roster | `AttendanceController.recordAttendance` | ✅ |
| T-ATT-03 | Already checked in | `AttendanceController.recordAttendance` | ✅ |
| T-ATT-04 | Session not ongoing | `AttendanceController.recordAttendance` | ✅ |
| T-VER-01 | Matched vs unmatched split | `VerificationController.verifyAgainstRoster` | ✅ |
| T-VER-02 | CORRECT/REMOVE on unverified | `VerificationController.updateEntry` | ✅ |
| T-VER-03 | Finalize blocked | `VerificationController.finalizeAttendance` | ✅ |
| T-VER-04 | Finalize atomic + ATTENDED | `VerificationController.finalizeAttendance` | ✅ |
| T-MAT-01 | Eligible download | `MaterialController.listMaterials/downloadMaterial` | ✅ |
| T-AUTH-01 | Auth + role enforcement | `AuthController.login/activate/me` | ✅ |
| T-AUTH-02 | SR-10 identity | `resolveStudent` middleware | ✅ |
| T-E2E-01 | Happy path activate→register→checkin→finalize→history | Full stack | ✅ |

---

## 10. Route Mapping (§13.1)

| # | Endpoint | Auth | Controller | Test |
|---|----------|------|------------|------|
| 1 | POST `/api/auth/login` | public | `AuthController.login` | T-AUTH-01 |
| 2 | POST `/api/auth/activate` | public | `AuthController.activate` | T-AUTH-01 |
| 3 | GET `/api/auth/me` | any | `AuthController.me` | T-AUTH-01 |
| 4 | GET `/api/workshops` | public | `WorkshopController.listWorkshops` | — |
| 5 | GET `/api/workshops/:id` | public | `WorkshopController.getWorkshop` | — |
| 6 | GET `/api/registrations/prefill?workshopId=` | student | `RegistrationController.requestPrefill` | T-REG-01 |
| 7 | POST `/api/registrations` | student | `RegistrationController.processRegistration` | T-REG-01…05 |
| 8 | GET `/api/registrations/me` | student | `RegistrationController.getMyHistory` | T-REG-01 |
| 9 | POST `/api/attendance` | student | `AttendanceController.recordAttendance` | T-ATT-01…04 |
| 10 | GET `/api/participation/me` | student | `AttendanceController.getMyParticipation` | T-ATT-01 |
| 11 | GET `/api/workshops/:id/materials` | student | `MaterialController.listMaterials` | T-MAT-01 |
| 12 | GET `/api/materials/:id/download` | student | `MaterialController.downloadMaterial` | T-MAT-01 |
| 13 | GET `/api/verification/:workshopId/present` | admin | `VerificationController.requestPresentList` | T-VER-01 |
| 14 | POST `/api/verification/:workshopId/entries` | admin | `VerificationController.updateEntry` | T-VER-02 |
| 15 | POST `/api/verification/:workshopId/finalize` | admin | `VerificationController.finalizeAttendance` | T-VER-03, T-VER-04 |
| 16 | POST `/api/admin/workshops` | admin | `WorkshopController.createWorkshop` | T-WS-02 |
| 17 | PATCH `/api/admin/workshops/:id` | admin | `WorkshopController.updateWorkshop` | T-WS-02 |
| 18 | PATCH `/api/admin/workshops/:id/status` | admin | `WorkshopController.changeStatus` | T-WS-01 |
| 19 | GET `/api/admin/workshops/:id/roster` | admin | `WorkshopController.getRoster` | T-WS-02 |
| 20 | POST `/api/admin/workshops/:id/materials` | admin | `MaterialController.uploadMaterial` | T-MAT-01 |
| 21 | DELETE `/api/admin/materials/:id` | admin | `MaterialController.deleteMaterial` | T-MAT-01 |

---

## 11. Database Schema (§15.2)

| Table | Columns | Constraints |
|-------|---------|-------------|
| `users` | id (PK), email (UK), password_hash, role, full_name, created_at | email UNIQUE |
| `Student` | nim (PK), fullName, email (UK), studyProgram | nim ~ digits only, email ~ email pattern |
| `Admin` | id (PK), fullName, email (UK) | email UNIQUE |
| `Workshop` | id (PK), title, description, startTime, endTime, location, status | endTime > startTime, status IN (…) |
| `Registration` | id (PK), studentNim (FK), workshopId (FK), registrationDetails, registeredAt, status | UNIQUE(studentNim, workshopId), status IN (…) |
| `Attendance` | id (PK), registrationId (FK, UK), checkedInAt, status, isVerified, verifiedBy (FK), verifiedAt | UNIQUE registrationId, CHECK isVerified↔verifiedBy/verifiedAt |
| `WorkshopMaterial` | id (PK), workshopId (FK), title, fileName, filePath, fileType, uploadedBy (FK), uploadedAt | — |

### schema_migrations
| Table | Columns |
|-------|---------|
| `schema_migrations` | version (PK), appliedAt |

---

**Status: All requirements, use cases, controllers, models, middleware, routes, frontend pages, and tests are fully traced and implemented.**