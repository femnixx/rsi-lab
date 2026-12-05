# sikom-workshop — API Documentation

Base URL: `http://localhost:4000`  
Auth: `Authorization: Bearer <JWT>`  
Error format: `{ "message": "<ERROR_CODE>" }`  
All responses are JSON.

---

## Authentication Endpoints

### POST /api/auth/login — Sign in
**Auth:** Public  
**Body:** `{ email: string, password: string }`  
**Success:** `200 { token: string, user: { id, email, role } }`  
**Errors:** `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`

### POST /api/auth/activate — Activate student account
**Auth:** Public  
**Body:** `{ email: string, password: string }`  
**Success:** `201 { token: string, user: { id, email, role } }`  
**Errors:** `400 VALIDATION_ERROR`, `404 STUDENT_NOT_FOUND`, `409 ACCOUNT_EXISTS`

### GET /api/auth/me — Current user info
**Auth:** Any authenticated  
**Headers:** `Authorization: Bearer <token>`  
**Success:** `200 { user: { id, email, role } }`  
**Errors:** `401 UNAUTHORIZED`

---

## Workshop Endpoints

### GET /api/workshops — List workshops
**Auth:** Public  
**Query:** `?status=REGISTRATION_OPEN|REGISTRATION_CLOSED|ONGOING|ENDED`  
**Success:** `200 [{ id, title, description, startTime, endTime, location, status }]`  
**Errors:** None

### GET /api/workshops/:id — Workshop detail
**Auth:** Public  
**Success:** `200 { id, title, description, startTime, endTime, location, status }`  
**Errors:** `404 WORKSHOP_NOT_FOUND`

---

## Registration Endpoints

### GET /api/registrations/prefill?workshopId= — Pre-fill + history
**Auth:** Student  
**Headers:** `Authorization: Bearer <token>`  
**Query:** `workshopId: number`  
**Success:** `200 { profile: { nim, fullName, email, studyProgram }, history: [{ id, workshopId, title, status, registeredAt }] }`  
**Errors:** `404 WORKSHOP_NOT_FOUND`, `409 REGISTRATION_CLOSED`

### POST /api/registrations — Register for workshop
**Auth:** Student  
**Body:** `{ workshopId: number, registrationDetails?: string }`  
**Success:** `201 { registrationId: number }`  
**Errors:** `400 INVALID_NIM`, `404 WORKSHOP_NOT_FOUND`, `409 DUPLICATE`, `409 REGISTRATION_CLOSED`

### GET /api/registrations/me — Registration history
**Auth:** Student  
**Headers:** `Authorization: Bearer <token>`  
**Success:** `200 [{ id, studentNim, workshopId, registrationDetails, registeredAt, status, title, startTime, endTime, location }]`

---

## Attendance Endpoints

### POST /api/attendance — Check in
**Auth:** Student  
**Body:** `{ workshopId: number }`  
**Success:** `201 { status: "PRESENT", attendanceId: number }`  
**Errors:** `409 SESSION_NOT_ONGOING`, `404 NOT_REGISTERED`, `409 ALREADY_RECORDED`

### GET /api/participation/me — Participation history
**Auth:** Student  
**Headers:** `Authorization: Bearer <token>`  
**Success:** `200 [{ id, workshopId, title, startTime, endTime, location, checkedInAt, status, isVerified }]`

---

## Material Endpoints

### GET /api/workshops/:id/materials — List materials
**Auth:** Student  
**Success:** `200 [{ id, title, fileName, fileType, uploadedAt }]`  
**Errors:** `403 MATERIAL_ACCESS_DENIED`

### GET /api/materials/:id/download — Download material
**Auth:** Student  
**Success:** `200` file stream  
**Errors:** `403 MATERIAL_ACCESS_DENIED`, `404 MATERIAL_NOT_FOUND`

---

## Verification Endpoints (Admin Only)

### GET /api/verification/:workshopId/present — Matched/unmatched split
**Auth:** Admin  
**Success:** `200 { matchedList: [{ id, registrationId, checkedInAt, status, studentNim, fullName }], unmatchedList: [...] }`  
**Errors:** `404 WORKSHOP_NOT_FOUND`

### POST /api/verification/:workshopId/entries — Correct/Remove entry
**Auth:** Admin  
**Body:** `{ nim: string, action: "CORRECT" | "REMOVE" }`  
**Success:** `200 { status: "ok", action, attendanceId: number }`  
**Errors:** `400 VALIDATION_ERROR`, `404 NOT_REGISTERED`, `404 ENTRY_NOT_FOUND`, `409 ALREADY_FINALIZED`

### POST /api/verification/:workshopId/finalize — Finalize attendance
**Auth:** Admin  
**Body:** `{ workshopId: number }`  
**Success:** `200 { message: "Attendance list finalized", count: number }`  
**Errors:** `409 UNMATCHED_REMAIN`, `409 WORKSHOP_NOT_ENDED`, `409 ALREADY_FINALIZED`

---

## Admin Workshop Endpoints

### POST /api/admin/workshops — Create workshop
**Auth:** Admin  
**Body:** `{ title, description, startTime, endTime, location, status?: "REGISTRATION_OPEN" }`  
**Success:** `201 { id, title, description, startTime, endTime, location, status }`  
**Errors:** `400 VALIDATION_ERROR`

### PATCH /api/admin/workshops/:id — Edit workshop
**Auth:** Admin  
**Body:** `{ title?, description?, startTime?, endTime?, location?, status? }`  
**Success:** `200 { id, title, description, startTime, endTime, location, status }`  
**Errors:** `400 VALIDATION_ERROR`, `404 WORKSHOP_NOT_FOUND`

### PATCH /api/admin/workshops/:id/status — Change workshop status
**Auth:** Admin  
**Body:** `{ status: "REGISTRATION_OPEN" | "REGISTRATION_CLOSED" | "ONGOING" | "ENDED" }`  
**Success:** `200 { id, status }`  
**Errors:** `400 VALIDATION_ERROR`, `404 WORKSHOP_NOT_FOUND`, `409 INVALID_TRANSITION`

### GET /api/admin/workshops/:id/roster — Registered participants
**Auth:** Admin  
**Success:** `200 [{ id, studentNim, fullName, email, studyProgram, registrationDetails, registeredAt, status }]`

### POST /api/admin/workshops/:id/materials — Upload material
**Auth:** Admin  
**Body:** `multipart/form-data { file: File }`  
**Success:** `201 { id: number }`  
**Errors:** `400 VALIDATION_ERROR`

### DELETE /api/admin/materials/:id — Remove material
**Auth:** Admin  
**Success:** `204`  
**Errors:** `404 MATERIAL_NOT_FOUND`

---

## Error Code Catalog

| Code | HTTP | Meaning |
|------|------|---------|
| `VALIDATION_ERROR` | 400 | Malformed input |
| `INVALID_NIM` | 400 | NIM not digits-only or no such student |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password |
| `UNAUTHORIZED` | 401 | Missing/invalid token |
| `FORBIDDEN` | 403 | Wrong role |
| `MATERIAL_ACCESS_DENIED` | 403 | Not eligible for workshop materials |
| `WORKSHOP_NOT_FOUND` | 404 | Workshop not found |
| `STUDENT_NOT_FOUND` | 404 | Student not found |
| `NOT_REGISTERED` | 404 | NIM not on roster |
| `ENTRY_NOT_FOUND` | 404 | Unmatched entry not found |
| `MATERIAL_NOT_FOUND` | 404 | Material not found |
| `DUPLICATE` | 409 | Already registered for this workshop |
| `ACCOUNT_EXISTS` | 409 | Account already exists |
| `REGISTRATION_CLOSED` | 409 | Workshop is not `REGISTRATION_OPEN` |
| `SESSION_NOT_ONGOING` | 409 | Workshop is not `ONGOING` |
| `ALREADY_RECORDED` | 409 | Already checked in |
| `UNMATCHED_REMAIN` | 409 | Cannot finalize with unmatched entries |
| `WORKSHOP_NOT_ENDED` | 409 | Finalize requires `ENDED` |
| `ALREADY_FINALIZED` | 409 | Attendance already finalized |
| `INVALID_TRANSITION` | 409 | Illegal status transition |

---

## Workshop Status Transitions

| From → To | Allowed |
|-----------|---------|
| `REGISTRATION_OPEN` → `REGISTRATION_CLOSED` | ✅ |
| `REGISTRATION_OPEN` → `ONGOING` | ✅ |
| `REGISTRATION_CLOSED` → `REGISTRATION_OPEN` | ✅ |
| `REGISTRATION_CLOSED` → `ONGOING` | ✅ |
| `ONGOING` → `ENDED` | ✅ |
| All others | ❌ `INVALID_TRANSITION` |

---

## Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Student | `student1@student.example` | `Password123!` |
| Admin | `admin1@bcc.example` | `Password123!` |

---

## Development Setup

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Run migrations and seed
cd backend && npm run migrate && npm run seed

# 3. Start backend
npm run dev

# 4. Start frontend (separate terminal)
cd ../frontend && npm run dev
```

**URLs:**
- Backend API: `http://localhost:4000`
- Frontend: `http://localhost:5173`
