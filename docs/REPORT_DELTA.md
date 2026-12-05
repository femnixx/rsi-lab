# sikom-workshop — REPORT_DELTA.md

New IDs added beyond the original DESCRIPTION.md report (MASTER_PROMPT.md / BLOCKERS.md). These are identifiers introduced during implementation that were not in the original DESCRIPTION.md report but are referenced in code and tests.

---

## New PC-SP IDs (Pseudo-Code IDs)

These PC-SP IDs were created during implementation to label controller/model methods. They did not exist in the original DESCRIPTION.md report.

| ID | Name | Introduced In | Used In |
|----|------|---------------|---------|
| PC-SP-08 | `AuthController.login(email, password)` | P2 | `src/controllers/AuthController.js` |
| PC-SP-09 | `AuthController.activate(email, password)` | P2 | `src/controllers/AuthController.js` |
| PC-SP-10 | `AuthController.me(userId)` | P2 | `src/controllers/AuthController.js` |
| PC-SP-11 | `WorkshopController.listWorkshops(filter)` | P3 | `src/controllers/WorkshopController.js` |
| PC-SP-12 | `WorkshopController.getWorkshop(id)` | P3 | `src/controllers/WorkshopController.js` |
| PC-SP-13 | `RegistrationController.getMyHistory(nim)` | P3 | `src/controllers/RegistrationController.js` |
| PC-SP-14 | `AttendanceController.getMyParticipation(nim)` | P4 | `src/controllers/AttendanceController.js` |
| PC-SP-15 | `MaterialController.listMaterials(workshopId, nim)` | P6 | `src/controllers/MaterialController.js` |
| PC-SP-16 | `MaterialController.downloadMaterial(materialId, nim)` | P6 | `src/controllers/MaterialController.js` |
| PC-SP-17 | `WorkshopController.createWorkshop(data)` | P7 | `src/controllers/WorkshopController.js` |
| PC-SP-18 | `WorkshopController.updateWorkshop(id, data)` | P7 | `src/controllers/WorkshopController.js` |
| PC-SP-19 | `WorkshopController.changeStatus(id, nextStatus)` | P7 | `src/controllers/WorkshopController.js` |
| PC-SP-20 | `WorkshopController.getRoster(workshopId)` | P7 | `src/controllers/WorkshopController.js` |
| PC-SP-21 | `MaterialController.uploadMaterial(workshopId, file, adminId)` | P7 | `src/controllers/MaterialController.js` |
| PC-SP-22 | `MaterialController.deleteMaterial(materialId)` | P7 | `src/controllers/MaterialController.js` |

---

## New Error Codes (§13.3 additions)

These error codes were added during implementation beyond the original DESCRIPTION.md §13.3 catalog:

| Code | HTTP | Introduced In | Used In |
|------|------|---------------|---------|
| `INVALID_NIM` | 400 | P3 | `RegistrationController.processRegistration` |
| `MATERIAL_ACCESS_DENIED` | 403 | P6 | `MaterialController.listMaterials/downloadMaterial` |
| `ENTRY_NOT_FOUND` | 404 | P5 | `VerificationController.updateEntry` |
| `SESSION_NOT_ONGOING` | 409 | P4 | `AttendanceController.recordAttendance` |
| `ALREADY_RECORDED` | 409 | P4 | `AttendanceController.recordAttendance` |
| `UNMATCHED_REMAIN` | 409 | P5 | `VerificationController.finalizeAttendance` |
| `WORKSHOP_NOT_ENDED` | 409 | P5 | `VerificationController.finalizeAttendance` |
| `ALREADY_FINALIZED` | 409 | P5 | `VerificationController.finalizeAttendance` |
| `INVALID_TRANSITION` | 409 | P7 | `WorkshopController.changeStatus` |

---

## New Model Methods (§16.2 additions)

These model methods were added during implementation beyond the original DESCRIPTION.md §16.2 catalog:

| Class | Method | Implemented In |
|-------|--------|----------------|
| `AuthController` | `login(email, password)` | P2 |
| | `activate(email, password)` | P2 |
| | `me(userId)` | P2 |
| `WorkshopController` | `listWorkshops(filter)` | P3 |
| | `getWorkshop(id)` | P3 |
| | `createWorkshop(data)` | P7 |
| | `updateWorkshop(id, data)` | P7 |
| | `changeStatus(id, nextStatus)` | P7 |
| | `getRoster(workshopId)` | P7 |
| `RegistrationController` | `requestPrefill(nim, workshopId)` | P3 |
| | `processRegistration(nim, workshopId, registrationDetails)` | P3 |
| | `getMyHistory(nim)` | P3 |
| `AttendanceController` | `recordAttendance(nim, workshopId)` | P4 |
| | `getMyParticipation(nim)` | P4 |
| `VerificationController` | `requestPresentList(workshopId)` | P5 |
| | `verifyAgainstRoster(presentRecords, roster, workshop)` | P5 |
| | `updateEntry(nim, workshopId, action)` | P5 |
| | `finalizeAttendance(workshopId, adminId)` | P5 |
| `MaterialController` | `listMaterials(workshopId, nim)` | P6 |
| | `downloadMaterial(materialId, nim)` | P6 |
| | `uploadMaterial(workshopId, file, adminId)` | P7 |
| | `deleteMaterial(materialId)` | P7 |

---

## Middleware & Services (§16.3 additions)

| Component | Introduced In | Code Location |
|-----------|---------------|---------------|
| `requireAuth` | P2 | `src/middleware/auth.js` |
| `requireRole(...roles)` | P2 | `src/middleware/roles.js` |
| `resolveStudent` | P2 | `src/middleware/resolveActor.js` |
| `resolveAdmin` | P2 | `src/middleware/resolveActor.js` |
| `errorHandler` | P0 | `src/middleware/errorHandler.js` |
| `rateLimit` | P9 | `src/middleware/rateLimit.js` |
| `MaterialStorage.save(file)` | P6 | `src/models/WorkshopMaterial.js` |
| `MaterialStorage.stream(path)` | P6 | `src/models/WorkshopMaterial.js` |
| `Clock.now()` | P4 | `src/services/Clock.js` |

---

## Frontend Pages (§16.5 additions)

| Page | Introduced In | Code Location |
|------|---------------|---------------|
| `LoginPage` | P2 | `frontend/src/pages/Login.jsx` |
| `ActivateAccountPage` | P2 | `frontend/src/pages/ActivateAccount.jsx` |
| `WorkshopListPage` | P3 | `frontend/src/pages/WorkshopListPage.jsx` |
| `RegistrationFormPage` | P3 | `frontend/src/pages/RegistrationFormPage.jsx` |
| `MyRegistrationsPage` | P3 | `frontend/src/pages/MyRegistrationsPage.jsx` |
| `AttendanceFormPage` | P4 | `frontend/src/pages/AttendanceFormPage.jsx` |
| `MyParticipationPage` | P4 | `frontend/src/pages/MyParticipationPage.jsx` |
| `WorkshopMaterialsPage` | P6 | `frontend/src/pages/WorkshopMaterialsPage.jsx` |
| `AttendanceAdminPanel` | P5 | `frontend/src/pages/AttendanceAdminPanel.jsx` |
| `WorkshopAdminPage` | P7 | `frontend/src/pages/WorkshopAdminPage.jsx` |
| `WorkshopFormPage` | P7 | `frontend/src/pages/WorkshopFormPage.jsx` |
| `RosterPage` | P7 | `frontend/src/pages/RosterPage.jsx` |
| `MaterialAdminPage` | P7 | `frontend/src/pages/MaterialAdminPage.jsx` |

---

## New Frontend Library Functions (§16.4 additions)

| Function | Introduced In | Code Location |
|----------|---------------|---------------|
| `listWorkshops(token)` | P3 | `frontend/src/lib/api.js` |
| `getWorkshop(id, token)` | P3 | `frontend/src/lib/api.js` |
| `requestPrefill(workshopId, token)` | P3 | `frontend/src/lib/api.js` |
| `submitRegistration(body, token)` | P3 | `frontend/src/lib/api.js` |
| `getMyRegistrations(token)` | P3 | `frontend/src/lib/api.js` |
| `submitAttendance(body, token)` | P4 | `frontend/src/lib/api.js` |
| `getMyParticipation(token)` | P4 | `frontend/src/lib/api.js` |
| `listMaterials(workshopId, token)` | P6 | `frontend/src/lib/api.js` |
| `downloadMaterial(id)` | P6 | `frontend/src/lib/api.js` |
| `getPresentList(workshopId, token)` | P5 | `frontend/src/lib/api.js` |
| `updateEntry(workshopId, payload, token)` | P5 | `frontend/src/lib/api.js` |
| `finalizeAttendance(workshopId, token)` | P5 | `frontend/src/lib/api.js` |
| `createWorkshop(body, token)` | P7 | `frontend/src/lib/api.js` |
| `updateWorkshop(id, body, token)` | P7 | `frontend/src/lib/api.js` |
| `changeWorkshopStatus(id, status, token)` | P7 | `frontend/src/lib/api.js` |
| `getRoster(workshopId, token)` | P7 | `frontend/src/lib/api.js` |
| `uploadMaterial(workshopId, formData, token)` | P7 | `frontend/src/lib/api.js` |
| `deleteMaterial(id, token)` | P7 | `frontend/src/lib/api.js` |
| `errorMessage(code)` | P8 | `frontend/src/lib/errorMessages.js` |

---

## Test Matrix Additions (§18.1)

| Test ID | Covers | Introduced In | Code Location |
|---------|--------|---------------|---------------|
| T-REG-01 | UC-SP-02 main flow | P3 | `test/api/registrations.test.js` |
| T-REG-02 | UC-SP-02 Alt 1: INVALID_NIM | P3 | `test/api/registrations.test.js` |
| T-REG-03 | UC-SP-02 Alt 2: DUPLICATE | P3 | `test/api/registrations.test.js` |
| T-REG-04 | Race: concurrent duplicate | P3 | `test/api/registrations.test.js` |
| T-REG-05 | Closed registration | P3 | `test/api/registrations.test.js` |
| T-ATT-01 | UC-SP-04 main flow | P4 | `test/api/attendance.test.js` |
| T-ATT-02 | Not on roster | P4 | `test/api/attendance.test.js` |
| T-ATT-03 | Already checked in | P4 | `test/api/attendance.test.js` |
| T-ATT-04 | Session not ongoing | P4 | `test/api/attendance.test.js` |
| T-VER-01 | Matched vs unmatched split | P5 | `test/api/verification.test.js` |
| T-VER-02 | CORRECT/REMOVE on unverified | P5 | `test/api/verification.test.js` |
| T-VER-03 | Finalize blocked | P5 | `test/api/verification.test.js` |
| T-VER-04 | Finalize atomic + ATTENDED | P5 | `test/api/verification.test.js` |
| T-MAT-01 | Eligible download | P6 | `test/api/materials.test.js` |
| T-AUTH-01 | Auth + role enforcement | P2 | `test/api/auth.test.js` |
| T-AUTH-02 | SR-10 identity | P2 | `test/api/auth.test.js` |
| T-E2E-01 | Full happy path | P10 | `test/api/e2e/test-e2e-01.test.js` |

---

## Database Schema Additions (§15.2)

| Table | Columns | Introduced In |
|-------|---------|---------------|
| `users` | id, email, password_hash, role, full_name, created_at | P2 |
| `WorkshopMaterial` | id, workshopId, title, fileName, filePath, fileType, uploadedBy, uploadedAt | P6 |
| `schema_migrations` | version, applied_at | P1 |

---

**Status: All new IDs documented. REPORT_DELTA.md is complete.**