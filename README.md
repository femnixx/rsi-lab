# sikom-workshop — Workshop Registration & Attendance System

sikom-workshop is a workshop registration and attendance management system for the SP module of BCC SIKOM. Students can register for workshops and check in during sessions. Admins can manage workshops, verify attendance against the roster, and finalize attendance lists.

## Table of Contents

- [Quick Start](#quick-start)
- [Test Accounts](#test-accounts)
- [What You Can Do](#what-you-can-do)
- [API Endpoints](#api-endpoints)
- [Test Suite](#test-suite)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)

---

## Quick Start

### Prerequisites

- **Docker Desktop** (for PostgreSQL)
- **Node.js 20+** and npm
- **Git**

### Step 1 — Clone the repository

```bash
git clone git@github.com:femnixx/rsi-lab.git
cd sikom-workshop
```

### Step 2 — Start everything

Choose your OS:

#### Linux
```bash
./scripts/start-dev.sh
```

#### macOS
```bash
./scripts/start-dev-mac.sh
```

#### Windows (PowerShell)
```powershell
.\scripts\start-dev.ps1
```

#### Windows (Command Prompt)
```cmd
scripts\start-dev.bat
```

What the script does:
1. Checks Docker is running
2. Starts PostgreSQL via `docker compose up -d`
3. Runs database migrations and seed data
4. Installs backend & frontend dependencies
5. Starts backend on `http://localhost:4000`
6. Starts frontend on `http://localhost:5173`

**To stop:** Press `Ctrl+C` in the terminal running the script.

---

## Test Accounts

| Role | E-mail | Password | What you can do |
|------|--------|----------|-----------------|
| Student | `student1@student.example` | `Password123!` | Register for workshops, check in during sessions, view registrations & participation history, download materials |
| Admin | `admin1@bcc.example` | `Password123!` | Create/edit workshops, change workshop status, view roster, verify attendance, finalize attendance, upload/delete materials |

---

## What You Can Do (User Stories)

### Student
1. **Sign in** with `student1@student.example` / `Password123!`
2. **Browse workshops** on the home page
3. **Register** for an open workshop (form pre-fills with your details)
4. **View your registrations** at "My Registrations"
5. **Check in** during an ongoing workshop you're registered for
6. **View participation history** showing ATTENDED/ABSENT/REGISTERED status
7. **Download materials** for workshops you're registered for

### Admin
1. **Sign in** with `admin1@bcc.example` / `Password123!`
2. **Manage workshops** — create, edit, change status (Registration Open → Ongoing → Ended)
3. **View roster** of registered students per workshop
4. **Verify attendance** — check matched vs unmatched check-ins, correct or remove entries
5. **Finalize attendance** — marks attendees as ATTENDED and no-shows as ABSENT
6. **Upload/delete materials** for workshops

---

## API Endpoints

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/auth/login` | POST | Public | Sign in |
| `/api/auth/activate` | POST | Public | Activate account |
| `/api/auth/me` | GET | Any | Current user info |
| `/api/workshops` | GET | Public | List workshops |
| `/api/workshops/:id` | GET | Public | Workshop detail |
| `/api/registrations/prefill?workshopId=` | GET | Student | Pre-fill + history |
| `/api/registrations` | POST | Student | Register |
| `/api/registrations/me` | GET | Student | Registration history |
| `/api/attendance` | POST | Student | Check in |
| `/api/participation/me` | GET | Student | Participation history |
| `/api/workshops/:id/materials` | GET | Student | List materials |
| `/api/materials/:id/download` | GET | Student | Download file |
| `/api/verification/:id/present` | GET | Admin | Matched/unmatched list |
| `/api/verification/:id/entries` | POST | Admin | Correct/Remove entry |
| `/api/verification/:id/finalize` | POST | Admin | Finalize attendance |
| `/api/admin/workshops` | POST | Admin | Create workshop |
| `/api/admin/workshops/:id` | PATCH | Admin | Edit workshop |
| `/api/admin/workshops/:id/status` | PATCH | Admin | Change status |
| `/api/admin/workshops/:id/roster` | GET | Admin | Registered participants |
| `/api/admin/workshops/:id/materials` | POST | Admin | Upload material |
| `/api/admin/materials/:id` | DELETE | Admin | Remove material |

All error responses: `{ "message": "<ERROR_CODE>" }`

---

## Test Suite

Run all backend tests (each test file passes independently):

```bash
cd backend
npm test
```

Individual test files:
- `test/api/auth.test.js` — Login, activate, role enforcement (10 tests)
- `test/api/registrations.test.js` — Pre-fill, register, duplicate, closed (8 tests)
- `test/api/attendance.test.js` — Check-in, not registered, already recorded, session not ongoing (5 tests)
- `test/api/verification.test.js` — Matched/unmatched, correct/remove, finalize blocked, atomic finalize (10 tests)
- `test/api/materials.test.js` — Eligibility, path traversal (4 tests)
- `test/api/admin.test.js` — Status transitions, CRUD, upload/delete (14 tests)
- `test/unit/constraints.test.js` — Database constraints (3 tests)
- `test/e2e/test-e2e-01.test.js` — Full happy path: activate → register → check in → finalize → history (1 test)

### Run frontend lint
```bash
cd frontend
npm run lint
```

---

## Manual Smoke Test

1. **Start the app:** `./scripts/start-dev.sh`
2. **Open frontend:** http://localhost:5173
3. **Sign in as student:** `student1@student.example` / `Password123!`
4. **Register:** Click "Register" on an open workshop — you should see a confirmation
5. **Try registering again:** Should show `DUPLICATE` error
6. **Check in:** Admin goes to workshops, changes status to `ONGOING`; student clicks "Check in"
7. **Admin finalizes:** Admin ends the workshop, goes to verification panel, finalizes attendance
8. **Verify:** Student's participation history now shows `ATTENDED`

---

## Project Structure

```
sikom-workshop/
├── .env                          # Environment variables (local dev)
├── .env.example                  # Environment template
├── .gitignore
├── AGENTS.md                     # Instructions for AI agents
├── BLOCKERS.md                   # Decisions with defaults
├── DESCRIPTION.md                # Full product specification
├── INSTRUCTIONS.md               # Commands & conventions
├── MASTER_PROMPT.md              # Engineering rules & phases
├── PROGRESS.md                   # Session state & SITREP
├── docker-compose.yml            # PostgreSQL 16
├── package.json                  # Root scripts (migrate, seed)
├── db/
│   ├── migrations/
│   │   ├── 001_init.sql          # users, Student, Admin, Workshop, Registration, Attendance
│   │   └── 002_materials.sql     # WorkshopMaterial
│   ├── seed/
│   │   └── seed.sql              # 30 fictional students, 2 admins, 4 workshops
│   └── scripts/
│       ├── migrate.js            # Runs migrations
│       └── seed.js               # Seeds fictional data + dev accounts
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── app.js                # Express app + middleware
│   │   ├── config.js             # Environment config
│   │   ├── db.js                 # PostgreSQL pool
│   │   ├── config.js
│   │   ├── errors.js             # AppError + error code catalog
│   │   ├── controllers/          # Auth, Workshop, Registration, Attendance, Verification, Material
│   │   ├── models/               # User, Student, Admin, Workshop, Registration, Attendance, WorkshopMaterial
│   │   ├── middleware/           # auth, roles, resolveActor, errorHandler, rateLimit, requestId
│   │   ├── routes/               # auth, workshops, registrations, attendance, verification, materials, admin
│   │   └── services/             # Clock
│   └── test/
│       ├── api/                  # auth, registrations, attendance, verification, materials, admin, e2e-01
│       └── unit/                 # constraints
├── frontend/
│   ├── package.json
│   └── src/
│       ├── lib/                  # api.js, auth.js, errorMessages.js
│       ├── components/           # RequireRole, Layout
│       ├── pages/                # Login, ActivateAccount, WorkshopList, RegistrationForm, MyRegistrations, AttendanceForm, MyParticipation, WorkshopMaterials, WorkshopAdmin, WorkshopForm, Roster, MaterialAdmin, AttendanceAdminPanel
│       └── routes.jsx
├── scripts/
│   ├── start-dev.sh              # Linux
│   ├── start-dev-mac.sh          # macOS
│   ├── start-dev.ps1             # Windows PowerShell
│   └── start-dev.bat             # Windows CMD
└── docs/
    ├── TRACEABILITY.md           # Requirements → code traceability
    ├── API.md                    # Full API documentation
    └── REPORT_DELTA.md           & New IDs added beyond DESCRIPTION.md
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm run migrate` fails | Make sure Postgres is running: `docker compose up -d` |
| Port 4000/5173 already in use | Kill existing processes: `pkill -f "npm run dev"` (Linux/Mac) or close CMD windows (Windows) |
| Backend fails to start | Check `/tmp/sikom-backend.log` |
| Frontend fails to start | Check `/tmp/sikom-frontend.log` |
| "Docker daemon is not running" | Start Docker Desktop |
| Tests fail | Run each test file individually: `npm test` runs all, but some may conflict due to shared test DB |

---

## License

MIT
