# DESCRIPTION.md — SIKOM Workshop Module (SP): Registration, Attendance & Material Distribution

> **Working name:** `sikom-workshop`
> **Origin:** SP part of the BCC Integrated Information System (SIKOM), Rekayasa Sistem Informasi, FILKOM UB.
> **Sources:** `BCC_Modul_2_Praktikum_Rekayasa_Sistem_Informasi` (Modul I: requirements, SRS), `-1` (Modul III: use case, activity, sequence, class, pseudocode), `-2` (Modul IV: DDL, source code, UI code, traceability).
> **Rule for this file:** it is the single source of truth for the build. Where the three reports disagree, this file wins and the disagreement is logged in `BLOCKERS.md`.

---

## 0. How to read this document

| Marker | Meaning |
|---|---|
| **[DOC]** | Taken directly from your reports (IDs kept so the report and the code stay traceable). |
| **[NEW]** | Added by me so the module works as an independent system. Not in your reports yet. |
| **[FIX]** | A correction to something in the reports (see `BLOCKERS.md`). |

---

## 1. What it is

### 1.1 One-paragraph description

`sikom-workshop` is a small web application that replaces BCC's per-workshop Google Forms and WhatsApp distribution with one continuous participant record. A FILKOM student signs in, opens a workshop, sees their details pre-filled, registers once (duplicates are blocked), checks in during the session, and later sees the schedule, downloads the materials and views their participation history. A Workshop Admin (Talent Development) opens and closes registration, runs the session, watches check-ins as they arrive, reconciles them against the registered roster and finalizes the attendance list, which updates every participant's history.

### 1.2 Problem it solves [DOC §1.1.1–1.1.2]

| AS-IS | TO-BE |
|---|---|
| A separate Google Form per workshop | One registration portal and one participant database |
| Schedules and materials shared in crowded WhatsApp groups | Schedule and materials are served inside the system, per participant |
| No central knowledge of who attended what | One participation history per student, updated when attendance is finalized |
| Duplicate and messy registrations | Duplicates are detected and blocked instantly |

### 1.3 Position in the larger system

This project covers **only the SP part** of SIKOM: features 5 and 6 of Modul I §1.3 (Centralized Workshop Registration & Participant Database; Attendance and Schedule/Material Distribution). Nothing outside those two features is built here. Anything that belongs to the rest of SIKOM is out of scope.

### 1.4 Design principle: independent now, mergeable later

Build it as a complete system on its own, but keep the following **merge seams** so it can be dropped into SIKOM:

1. **Same stack and conventions as the SP code in Modul IV** (SC01–SC11, UI01–UI05): Node + Express (ESM) + `pg` + JWT; React + Vite + Tailwind. No ORM.
2. **Same auth contract**: `req.user = { id, email, role }`, `requireAuth`, `requireRole(...)`. In SIKOM, replace this module's `/api/auth` with the shared one; nothing else changes.
3. **A plain `users` table** (`id, email, password_hash, role, full_name, created_at`) that the larger system can replace with its own.
4. **Same error envelope** `{ "message": "<ERROR_CODE>" }` and the same `apiFetch` wrapper on the frontend.
5. **All routes under `/api/...`** using only the SP prefixes in §13 (`/api/registrations`, `/api/attendance`, `/api/verification`, `/api/workshops`, `/api/materials`, `/api/auth`, `/api/admin/workshops`).
6. **Material storage hidden behind one class** (`MaterialStorage`) so the storage backend (disk, bucket) can change later.

---

## 2. Scope

| Area | In scope (MVP) | In scope (stretch) | Out of scope |
|---|---|---|---|
| Account | Login, activation of an existing student account | Password reset | Self-signup of non-students, SSO |
| Registration | Pre-fill, validate NIM, block duplicate, confirm, history | Capacity limit, cancel registration | Payments, waitlists |
| Attendance | Check-in during an ongoing session, already-recorded handling | Rate limiting, per-session check-in code | QR / GPS |
| Admin | Live list, verify vs roster, correct/remove, finalize | CSV export of attendance | Certificates |
| Materials | Schedule view, list and download for participants | Upload UI for admins | Video streaming |
| Workshop mgmt | Seeded workshops + status transitions via API [NEW] | Admin UI to create/edit | Recurring workshops |
| Notifications | In-app confirmation and error messages | E-mail confirmation | WhatsApp / social-media push |
| Reporting | Participation history per student | Per-workshop attendance summary | Organization-wide dashboards or reports |

---

## 3. Actors and roles

| Code | Actor | Role in the system | Logs in? | Source |
|---|---|---|---|---|
| STD | FILKOM Student | Registers, checks in, views history and materials | Yes | [DOC] |
| PAR | Workshop Participant | **Specialization of STD**: a student whose registration is confirmed. Inherits every STD use case. | Yes | [DOC §3.1 Generalisasi Aktor] |
| ADM | Workshop Admin / Organizer (Talent Development) | Manages workshop status, watches attendance, verifies and finalizes | Yes | [DOC] |
| SYS | Integrated Workshop Information System | Validates NIM, detects duplicates, matches roster, writes history, serves files | n/a (it is the system) | [DOC] |

> **Lecturer rules to respect in the report (from your notes):** user stories contain nothing technical; the use case diagram shows only what the *user* does, and what the *system* does is kept separate (the `include` use cases); no activity diagram, DFD or conceptual model in Bab 3; the domain model shows class names with empty bodies plus connections and cardinality. These rules apply to the **report**. The code in this repo naturally contains the technical detail.

### 3.1 Role mapping to the technical `role` claim

| Actor | `users.role` | Linked record |
|---|---|---|
| STD / PAR | `student` | `Student` row with the same e-mail (case-insensitive) |
| ADM | `admin` | `Admin` row with the same e-mail (same approach as `resolveAdmin` in SC11) |

---

## 4. Features

| ID | Feature | Roles | Summary | Use cases |
|---|---|---|---|---|
| F-01 | Account sign-in | STD, ADM | Sign in; a student with an existing student record can activate an account | UC-SP-01 |
| F-02 | Centralized registration | STD | One form per workshop, pre-filled from the student's profile, with history shown | UC-SP-02, 10, 11, 12 |
| F-03 | Duplicate protection | SYS | Same student + same workshop can only register once, even under concurrent submits | UC-SP-10 |
| F-04 | Registration history | STD | List every workshop the student registered for | UC-SP-03 |
| F-05 | Attendance check-in | PAR | One-field check-in while the session is ongoing | UC-SP-04 |
| F-06 | Live attendance panel | ADM | Real-time list of checked-in participants | UC-SP-07 |
| F-07 | Roster verification | ADM, SYS | Match check-ins to the roster; correct or remove unmatched ones | UC-SP-08 |
| F-08 | Finalize attendance | ADM, SYS | Confirm the list; mark records verified; update participation history | UC-SP-09, 13 |
| F-09 | Schedule and materials | PAR | See the schedule, list and download materials | UC-SP-05 |
| F-10 | Participation history | STD | See attended / absent / registered per workshop | UC-SP-06 |
| F-11 | Workshop management [NEW] | ADM | Create/edit workshops and move them through their lifecycle | UC-SP-14 |
| F-12 | Material management [NEW] | ADM | Attach / remove materials for a workshop | UC-SP-15 |

---

## 5. Business process (BPMN)

> Mermaid cannot draw true BPMN. The diagrams below are BPMN-style swimlane flows for planning; the tables under each list the exact lanes, events, tasks and gateways so you can redraw them in bpmn.io / Camunda Modeler / draw.io for the report. Your reports reference `V5 Workshop Registration To-Be` and `V6 Attendance & Material Distribution To-Be`.

### 5.1 AS-IS (summary) [DOC]

Student finds a Google Form link in WhatsApp or social media, fills the form again for every workshop, the organizer collects spreadsheets, attendance is taken on paper or yet another form, and materials are posted in a chat group. There is no combined participation record.

### 5.2 TO-BE V5: Workshop Registration & Participant Data Validation

```mermaid
flowchart TB
  subgraph STD["Lane: FILKOM Student"]
    s0(("Start")) --> s1["Sign in"]
    s2["Open workshop registration link"]
    s3["Review pre-filled data"] --> s4["Enter missing details and submit"]
    s5["Correct data"] --> s4
    s6["Read confirmation"] --> e1(("End: registered"))
    s7["Read error"] --> e2(("End: not registered"))
  end
  subgraph SYS["Lane: System (Portal + Central DB)"]
    y1["Authenticate"] --> g1{"Credentials valid?"}
    g1 -- "no" --> y1e["Show login error"] --> s1
    g1 -- "yes" --> s2
    s2 --> y2["Load workshop"] --> g2{"Registration open?"}
    g2 -- "no" --> y2e["Show REGISTRATION_CLOSED"] --> s7
    g2 -- "yes" --> y3["Retrieve profile and history by NIM"] --> y4["Display pre-filled form"] --> s3
    s4 --> y5["Validate NIM"] --> g3{"NIM valid?"}
    g3 -- "no" --> y5e["Show INVALID_NIM"] --> s5
    g3 -- "yes" --> y6["Check duplicate for this workshop"] --> g4{"Already registered?"}
    g4 -- "yes" --> y6e["Block and show DUPLICATE"] --> s7
    g4 -- "no" --> y7["Store registration (REGISTERED)"] --> y8["Show confirmation"] --> s6
  end
  s1 --> y1
```

| BPMN element | Lane | Name | Maps to |
|---|---|---|---|
| Start event | Student | Student wants to join a workshop | |
| Task | Student | Sign in | UC-SP-01 |
| Task | Student | Open workshop registration link | UC-SP-02 step 1 |
| Task | System | Retrieve student profile and history by NIM | AD-SP-01 B, SD-SP-01 msg 4–5 |
| Task | System | Display pre-filled form | AD-SP-01 C |
| Task | Student | Review pre-filled data / enter missing details / submit | AD-SP-01 D–F |
| Exclusive gateway | System | NIM valid? | UC-SP-10, AD-SP-01 G |
| Exclusive gateway | System | Already registered for this workshop? | UC-SP-10, AD-SP-01 H |
| Task | System | Store registration in central DB | SR-02, AD-SP-01 I |
| Task | System | Show confirmation / show error | UC-SP-11 / UC-SP-12 |
| End events | Student | Registered / Not registered | |

### 5.3 TO-BE V6: Attendance & Material Distribution

```mermaid
flowchart TB
  subgraph ADM["Lane: Workshop Admin / Organizer"]
    a0(("Session starts")) --> a1["Set workshop status to ONGOING"]
    a2["Monitor live check-in list"]
    a3["Correct or remove unmatched entries"]
    a4{"Confirm or cancel?"}
    a5["Cancel: list stays unconfirmed"] --> a9(("End: unconfirmed"))
    a6["Read finalization result"] --> a10(("End: finalized"))
  end
  subgraph STD["Lane: FILKOM Student / Participant"]
    p1["Open attendance form"] --> p2["Submit check-in"]
    p3["Read status or error"]
    m1["Open schedule and materials"] --> m2["Download material"]
  end
  subgraph SYS["Lane: System (Portal + Central DB)"]
    y1{"Session ongoing?"} -- "no" --> y1e["Show SESSION_NOT_ONGOING"] --> p3
    y1 -- "yes" --> y2{"NIM on roster?"}
    y2 -- "no" --> y2e["Show NOT_REGISTERED"] --> p3
    y2 -- "yes" --> y3{"Already checked in?"}
    y3 -- "yes" --> y3e["Show ALREADY_RECORDED"] --> p3
    y3 -- "no" --> y4["Record PRESENT (unverified)"] --> y5["Show attendance status"] --> p3
    y6["Verify check-ins vs roster"] --> g1{"Unmatched entries?"}
    g1 -- "yes" --> a3 --> y6
    g1 -- "no" --> a4
    a4 -- "confirm" --> y7["Mark records verified, update participation history"] --> a6
    a4 -- "cancel" --> a5
    m1 --> y8{"Allowed to access?"}
    y8 -- "no" --> y8e["Show MATERIAL_ACCESS_DENIED"]
    y8 -- "yes" --> y9["Serve file"] --> m2
  end
  a1 --> p1
  p2 --> y1
  a1 --> a2 --> y6
```

| BPMN element | Lane | Name | Maps to |
|---|---|---|---|
| Message start | Admin | Session starts; status set to ONGOING | State machine §14 |
| Task | Student | Open attendance form, submit NIM | UC-SP-04, AD-SP-02 A–B |
| Gateways | System | Session ongoing? NIM on roster? Already checked in? | SD-SP-02 msg 4–6 |
| Task | System | Record PRESENT with `isVerified = false` | SR-05, SD-SP-02 msg 7 |
| Task | Admin | Monitor live list | UC-SP-07 |
| Task | System | Verify vs roster | UC-SP-08, PC-SP-05 |
| Gateway | System | Unmatched entries? | AD-SP-03 B |
| Task | Admin | Correct or remove | PC-SP-06 |
| Gateway | Admin | Confirm or cancel? | AD-SP-03 C |
| Task | System | Mark verified and update history | UC-SP-13, PC-SP-07 |
| Task | Student | View schedule, download material | UC-SP-05, SR-06 |

---

## 6. User stories

> No technical terms (lecturer rule). Stories **US-SP-01…07** come from your Modul I. **US-SP-08…12** are added so the admin side and sign-in are covered. If your final revised story set differs, paste it into `docs/USER_STORIES.md` and tell the agent to re-run the traceability check; the code only depends on the requirement IDs in §8.

| ID | Story | Source | Acceptance criteria (Given / When / Then) |
|---|---|---|---|
| US-SP-01 | As a FILKOM Student, I want my personal details to be filled in automatically when I open a workshop registration form so that I do not have to type them again. | [DOC] | Given I am signed in and registration is open / When I open the form / Then my name, e-mail and study program are shown already filled in. |
| US-SP-02 | As a FILKOM Student, I want to instantly see which workshops I have already signed up for so that I can keep track of them. | [DOC] | Given I have registered for workshops / When I open the form or my history / Then I see each workshop with its status and date. |
| US-SP-03 | As a Workshop Admin, I want the same student to be blocked from registering twice for one workshop so that participant data stays clean. | [DOC] | Given a student is already registered / When they submit again / Then they see a duplicate message and no second registration exists. |
| US-SP-04 | As a FILKOM Student, I want my profile and registration history kept safely in one place so that my records are never lost or scattered across forms. | [DOC] | Given I registered for several workshops / When I look at my history / Then all of them are listed in one place. |
| US-SP-05 | As a confirmed Workshop Participant, I want to get direct access to the schedule and materials in the system so that I do not miss updates in crowded group chats. | [DOC] | Given I am registered / When I open the workshop / Then I see its schedule and can download its materials. |
| US-SP-06 | As a Workshop Participant, I want my attendance to be recorded during the session so that I can immediately see that my presence was noted. | [DOC] | Given the session is ongoing and I am registered / When I check in / Then I see that my attendance is recorded. |
| US-SP-07 | As a Workshop Participant, I want my attendance to update my overall participation history so that my record reflects what I really attended. | [DOC] | Given the organizer has confirmed the attendance list / When I open my history / Then the workshop shows as attended. |
| US-SP-08 | As a Workshop Admin, I want to see who has checked in while the session is running so that I know who is present. | [NEW] from ADM-UR-01 | Given the session is ongoing / When I open the attendance panel / Then I see check-ins as they arrive. |
| US-SP-09 | As a Workshop Admin, I want to compare the people who checked in against the registered list so that I can spot mistakes. | [NEW] from ADM-UR-02 | Given check-ins exist / When I open the panel / Then I see which are matched and which are not. |
| US-SP-10 | As a Workshop Admin, I want to confirm the final attendance list so that the official record is accurate. | [NEW] from ADM-UR-03 | Given every entry is matched / When I confirm / Then the list is final and participants' histories are updated. |
| US-SP-11 | As a Workshop Admin, I want to set up a workshop, open and close its registration and attach its materials so that students can find everything in one place. | [NEW] | Given I am an admin / When I create a workshop and open registration / Then students can see and register for it. |
| US-SP-12 | As a FILKOM Student, I want to sign in so that my records are private to me. | [NEW] from the "log in" analysis in Modul I | Given I have a student record / When I sign in / Then I only see my own records. |

---

## 7. Use cases

### 7.1 Use case list

| Code | Use case | Actor | Type | Source |
|---|---|---|---|---|
| UC-SP-01 | Login | STD, ADM | primary | [DOC] |
| UC-SP-02 | Submit Workshop Registration | STD | primary | [DOC] |
| UC-SP-03 | View Registration History | STD | primary | [DOC] |
| UC-SP-04 | Submit Workshop Attendance | STD (as PAR) | primary | [DOC] |
| UC-SP-05 | View Schedule & Download Workshop Materials | STD (as PAR) | primary | [DOC] |
| UC-SP-06 | View Participation History | STD | primary | [DOC] |
| UC-SP-07 | Monitor Real-time Attendance | ADM | primary | [DOC] |
| UC-SP-08 | Verify Attendance vs Registered Roster | ADM | `include` of 09 | [DOC] |
| UC-SP-09 | Finalize Attendance List | ADM | primary | [DOC] |
| UC-SP-10 | Validate NIM & Detect Duplicate Registration | SYS | `include` of 02 | [DOC] |
| UC-SP-11 | Show Registration Confirmation | SYS | `extend` of 02 [valid] | [DOC] |
| UC-SP-12 | Show Registration Error | SYS | `extend` of 02 [invalid / duplicate] | [DOC] |
| UC-SP-13 | Update Participation History | SYS | `include` of 09 | [DOC] |
| UC-SP-14 | Manage Workshop (create, edit, open/close registration, start/end session) | ADM | primary | [NEW] |
| UC-SP-15 | Manage Workshop Materials | ADM | primary | [NEW] |

### 7.2 Use case diagram

```mermaid
flowchart LR
  STD(["FILKOM Student (STD)"])
  PAR(["Workshop Participant (PAR)"])
  ADM(["Workshop Admin (ADM)"])
  PAR -- "generalization: inherits STD" --> STD

  subgraph SYSTEM["sikom-workshop"]
    UC01(["UC-SP-01 Login"])
    UC02(["UC-SP-02 Submit Workshop Registration"])
    UC03(["UC-SP-03 View Registration History"])
    UC04(["UC-SP-04 Submit Workshop Attendance"])
    UC05(["UC-SP-05 View Schedule & Download Materials"])
    UC06(["UC-SP-06 View Participation History"])
    UC07(["UC-SP-07 Monitor Real-time Attendance"])
    UC08(["UC-SP-08 Verify vs Roster"])
    UC09(["UC-SP-09 Finalize Attendance List"])
    UC10(["UC-SP-10 Validate NIM & Detect Duplicate"])
    UC11(["UC-SP-11 Show Confirmation"])
    UC12(["UC-SP-12 Show Error"])
    UC13(["UC-SP-13 Update Participation History"])
    UC14(["UC-SP-14 Manage Workshop"])
    UC15(["UC-SP-15 Manage Materials"])
  end

  STD --> UC01 & UC02 & UC03 & UC06
  PAR --> UC04 & UC05
  ADM --> UC01 & UC07 & UC09 & UC14 & UC15
  UC02 -. "include" .-> UC10
  UC11 -. "extend [valid]" .-> UC02
  UC12 -. "extend [invalid/duplicate]" .-> UC02
  UC09 -. "include" .-> UC08
  UC09 -. "include" .-> UC13
```

### 7.3 Use case specifications (compact)

Full tables for UC-SP-02, 04, 09 already exist in your Modul III. They are reproduced in short form and the missing ones are added.

**UC-SP-01 Login** [DOC name / NEW spec]
- Actors: STD, ADM. Pre: an account exists, or a student record exists with the entered e-mail (first-time activation).
- Main: 1. User opens sign-in. 2. Enters e-mail and password. 3. System checks credentials. 4. System opens the user's home (student: workshop list; admin: workshop dashboard).
- Alt 1: wrong credentials → `INVALID_CREDENTIALS`, retry. Alt 2: first time and e-mail matches a student record → user sets a password (activation); e-mail not found → `STUDENT_NOT_FOUND`.
- Post: a session token is held by the browser.

**UC-SP-02 Submit Workshop Registration** [DOC]
- Actor: STD. Pre: signed in; workshop is `REGISTRATION_OPEN`.
- Main: 1. Open registration link. 2. System pre-fills details. 3. Student reviews, adds details, submits. 4. System validates NIM and checks duplicate (UC-SP-10). 5. System stores the registration. 6. System shows confirmation (UC-SP-11).
- Alt 1: NIM invalid → UC-SP-12, student corrects. Alt 2: duplicate → blocked, UC-SP-12. Alt 3 [NEW]: registration closed → `REGISTRATION_CLOSED`.
- Post: registration stored; visible in the history.

**UC-SP-03 View Registration History** [DOC name / NEW spec]
- Actor: STD. Pre: signed in. Main: open "My registrations"; system lists workshop title, date, registration status. Alt: none yet → empty state. Post: no change.

**UC-SP-04 Submit Workshop Attendance** [DOC]
- Actor: PAR. Pre: signed in, registered, session `ONGOING`.
- Main: 1. Open attendance form. 2. Submit. 3. System matches against roster. 4. System records "present". 5. System shows status.
- Alt 1: not on roster → `NOT_REGISTERED`. Alt 2: already checked in → `ALREADY_RECORDED`. Alt 3 [NEW]: session not ongoing → `SESSION_NOT_ONGOING`.
- Post: attendance saved, visible on the admin panel, not yet verified.

**UC-SP-05 View Schedule & Download Workshop Materials** [DOC name / NEW spec]
- Actor: PAR. Pre: signed in, registered for the workshop (see decision D-01 in `BLOCKERS.md`).
- Main: 1. Open workshop. 2. System shows date, time, location. 3. System lists materials. 4. PAR downloads one.
- Alt 1: no materials yet → empty state. Alt 2: not registered → `MATERIAL_ACCESS_DENIED`.

**UC-SP-06 View Participation History** [DOC name / NEW spec]
- Actor: STD. Main: open "My participation"; system shows each workshop with ATTENDED / ABSENT / REGISTERED and check-in time. Post: no change.

**UC-SP-07 Monitor Real-time Attendance** [DOC]
- Actor: ADM. Pre: signed in as admin. Main: open attendance panel for a workshop; list refreshes every 5 s (see D-06). Post: no change.

**UC-SP-08 Verify Attendance vs Registered Roster** [DOC] (`include` of UC-SP-09)
- Matched = NIM on roster **and** check-in within [start − grace, end + grace]. Everything else is unmatched. [FIX: see B-05]

**UC-SP-09 Finalize Attendance List** [DOC]
- Actor: ADM. Pre: signed in as admin; session ended; attendance data exists.
- Main: 1. Admin monitors (UC-SP-07). 2. System verifies (UC-SP-08). 3. Admin confirms. 4. System updates participation history (UC-SP-13).
- Alt 1: unmatched entries → admin corrects (mark absent) or removes, then returns to step 2. Alt 2: admin cancels → nothing changes. Alt 3 [NEW]: already finalized → `ALREADY_FINALIZED`.

**UC-SP-13 Update Participation History** [DOC]
- System: sets `Registration.status = ATTENDED` for verified PRESENT records. [NEW, D-03] Registrations with no verified attendance become `ABSENT`.

**UC-SP-14 Manage Workshop** [NEW]
- Actor: ADM. Main: create workshop (title, start, end, location, description); edit; change status along the lifecycle in §14. Alt: invalid transition → `INVALID_TRANSITION`; `endTime <= startTime` → `VALIDATION_ERROR`.

**UC-SP-15 Manage Workshop Materials** [NEW]
- Actor: ADM. Main: choose workshop; upload file or add link with a title; remove a material. Alt: file too large / type not allowed → `VALIDATION_ERROR`.

---

## 8. Requirements

### 8.1 User requirements (SP subset) [DOC §1.4]

| Code | Requirement |
|---|---|
| STD-UR-01 | The student uses the system to access the workshop registration landing page |
| STD-UR-02 | The student submits workshop registration data via the registration link |
| STD-UR-03 | The student receives registration confirmation or error notifications |
| STD-UR-04 | The student submits attendance during a specific workshop session |
| STD-UR-05 | The student views and downloads active or past workshop materials |
| ADM-UR-01 | The admin monitors real-time present students on the admin panel |
| ADM-UR-02 | The admin cross-checks present students against the registered roster |
| ADM-UR-03 | The admin confirms and finalizes the workshop attendance list |
| STD-UR-06 [NEW] | The student views their own registration history |
| STD-UR-07 [NEW] | The student views their own participation history |
| ADM-UR-04 [NEW] | The admin manages workshops and their lifecycle |
| ADM-UR-05 [NEW] | The admin manages workshop materials |
| AUTH-UR-01 [NEW] | A user signs in and only sees what their role allows |

### 8.2 Functional requirements

| Code | Statement | Level | Use case | Priority |
|---|---|---|---|---|
| STD-FR-01 | The system displays the workshop registration landing page (workshop list) accessible to students. | Normal | UC-SP-01/02 | Must |
| STD-FR-02 | The system provides a registration form pre-filled with the student's details when the student opens the registration link. | Normal | UC-SP-02 | Must |
| STD-FR-03 | The system displays a registration confirmation, or an error if the NIM is invalid or the registration is a duplicate. | Normal | UC-SP-11/12 | Must |
| STD-FR-04 | The system provides an attendance form while the workshop session is ongoing. | Normal | UC-SP-04 | Must |
| STD-FR-05 | The system displays the schedule and a list of active/past materials with download options for eligible students. [FIX: eligibility rule is D-01] | Normal | UC-SP-05 | Must |
| STD-FR-06 [NEW] | The system lists the student's registration history. | Normal | UC-SP-03 | Must |
| STD-FR-07 [NEW] | The system lists the student's participation history (attended / absent / registered). | Normal | UC-SP-06 | Should |
| ADM-FR-01 | The system displays an admin panel with a real-time list of checked-in participants. | Normal | UC-SP-07 | Must |
| ADM-FR-02 | The system matches checked-in entries against the registered roster and lets the admin correct or remove unmatched ones. | Normal | UC-SP-08 | Must |
| ADM-FR-03 | The system provides a confirmation action that finalizes the attendance list. | Normal | UC-SP-09 | Must |
| ADM-FR-04 [NEW] | The system lets the admin create/edit workshops and change their status. | Normal | UC-SP-14 | Should (API: Must) |
| ADM-FR-05 [NEW] | The system lets the admin attach and remove materials. | Normal | UC-SP-15 | Should |
| AUTH-FR-01 [NEW] | The system authenticates users by e-mail and password. | Normal | UC-SP-01 | Must |
| AUTH-FR-02 [NEW] | The system lets an existing student record activate an account. | Normal | UC-SP-01 | Should |
| AUTH-FR-03 [NEW] | The system restricts admin functions to admin users and student functions to students. | Normal | all | Must |

### 8.3 System requirements [DOC SR-01…06] + [NEW]

| Code | Statement |
|---|---|
| SR-01 | Validates the NIM and queries the DB for existing records |
| SR-02 | Stores valid registration records into the centralized DB |
| SR-03 | Generates an error for invalid or duplicate registration |
| SR-04 | Matches attendance NIMs against the registered roster in real time |
| SR-05 | Writes confirmed present statuses to the centralized DB |
| SR-06 | Fetches workshop history and serves materials for download |
| SR-07 [NEW] | Enforces the workshop status lifecycle (§14) and rejects illegal transitions |
| SR-08 [NEW] | Prevents duplicate registrations and duplicate attendance at the database level (unique constraints), not only in application code |
| SR-09 [NEW] | Records who verified an attendance list and when (`verifiedBy`, `verifiedAt`) |
| SR-10 [NEW] | Derives the student identity (NIM) from the authenticated session, never from client-supplied input, for student actions |

### 8.4 Non-functional requirements

| Code | Category | Statement | Source |
|---|---|---|---|
| NFR-06 | Performance / integrity | Registration is validated and synchronized in real time to prevent duplicates across workshops. Duplicate check + insert < 300 ms p95 on a laptop-class DB. | [DOC] |
| NFR-07 | Accuracy | Roster matching is deterministic (by registration id); zero false matches; error rate 0 for well-formed data. | [DOC] |
| NFR-08 | Security | Registration and attendance data (including NIM) are stored securely: bcrypt password hashes, parameterized SQL only, secrets in env, HTTPS in production, NIM masked in logs. | [DOC] |
| NFR-09 | Performance | The admin panel shows attendance status without noticeable lag: refresh ≤ 5 s, 300 rows render < 1 s. | [DOC] |
| NFR-10 | Usability | Check-in is a one-tap action for a signed-in student on a phone (mobile-first layout). | [NEW] |
| NFR-11 | Reliability | Finalization is atomic (single transaction). Concurrent duplicate submits yield exactly one row. | [NEW] |
| NFR-12 | Traceability | Every controller method carries a comment with its `PC-SP-xx`, `UC-SP-xx`, `SD-SP-xx`. Names follow this document. | [NEW] |
| NFR-13 | Privacy | A student can read only their own registrations, attendance and participation; materials only if eligible. | [NEW] |
| NFR-14 | Testability | Every alternative flow in §7.3 has an automated test; controllers and models ≥ 80 % line coverage. | [NEW] |
| NFR-15 | Accessibility | Form fields have labels, visible focus, keyboard operation, AA contrast. | [NEW] |
| NFR-16 | Portability | Merge seams in §1.4 hold; no module-specific global state. | [NEW] |
| NFR-17 | Abuse resistance | Rate-limit auth and attendance endpoints (stretch). | [NEW] |

---

## 9. Noun extraction → domain model

### 9.1 Noun analysis (from user stories, BPMN and use cases)

| Candidate noun | Decision | Becomes | Reason |
|---|---|---|---|
| FILKOM Student / Student | **Class** | `Student` | Persistent entity with NIM identity |
| NIM (Student ID) | Attribute | `Student.nim` | Identifier, not an object |
| Personal details / profile | Attribute group | `Student.fullName, email, studyProgram` | |
| Workshop / Event | **Class** | `Workshop` | Persistent, has lifecycle |
| Schedule | Attribute group | `Workshop.startTime, endTime, location` | Not independent |
| Session | Merged | `Workshop` (status `ONGOING`) | One workshop = one session in the reports |
| Registration / Sign-up | **Class** | `Registration` | Relates Student and Workshop, has status and time |
| Registration details | Attribute | `Registration.registrationDetails` | |
| Registration history | Derived | query over `Registration` | Not stored separately |
| Roster / participant list | Derived | `Registration` rows of one workshop | |
| Attendance / Check-in / Presence | **Class** | `Attendance` | Has time, status and verification |
| Attendance list | Derived | `Attendance` rows of one workshop | |
| Participation history | Derived | join of `Registration`, `Attendance`, `Workshop` | |
| Workshop Admin / Organizer / Talent Development | **Class** + Actor | `Admin` | Verifies attendance; referenced by `verifiedBy` |
| Participant | Actor specialization | role of `Student` | Not a table |
| Material / Training material | **Class** [NEW] | `WorkshopMaterial` | Persistent files tied to a workshop |
| Account / Credentials | **Class** [NEW] | `User` (`users`) | Needed for sign-in |
| Confirmation, error notification | Rejected (UI output) | `RegistrationFormPage` messages | Boundary behavior |
| Database, portal, form, panel | Rejected (technical) | boundary / infrastructure | |
| WhatsApp group, Google Form | Rejected (AS-IS) | | Replaced by the system |

### 9.2 Domain model (class names + connections + cardinality)

Per the lecturer's rule, the report version is **class names with empty bodies**. The attributes below are for implementation.

```mermaid
classDiagram
  class Student
  class Workshop
  class Registration
  class Attendance
  class Admin
  class WorkshopMaterial
  class User

  Student "1" --> "0..*" Registration : makes
  Workshop "1" --> "0..*" Registration : receives
  Registration "1" --> "0..1" Attendance : results in
  Admin "1" --> "0..*" Attendance : verifies
  Workshop "1" --> "0..*" WorkshopMaterial : has
  Admin "1" --> "0..*" WorkshopMaterial : uploads
  User "1" .. "0..1" Student : signs in as (by e-mail)
  User "1" .. "0..1" Admin : signs in as (by e-mail)
```

| Class | Attributes | Source |
|---|---|---|
| Student | nim (PK), fullName, email (UK), studyProgram | [DOC DDL01] |
| Workshop | id, title, startTime, endTime, location, status, description? | [DOC DDL02] + description [NEW] |
| Registration | id, studentNim, workshopId, registrationDetails, registeredAt, status | [DOC DDL03] |
| Attendance | id, registrationId (UK), checkedInAt, status, isVerified, verifiedBy, verifiedAt | [DOC DDL05] |
| Admin | id, fullName, email (UK) | [DOC DDL04] |
| WorkshopMaterial | id, workshopId, title, fileName, filePath, fileType, uploadedBy, uploadedAt | [NEW] |
| User | id, email, password_hash, role, full_name, created_at | [NEW] |

---

## 10. Robustness analysis (ICONIX)

**Rules enforced:** actors talk only to boundaries; boundaries talk only to controls and actors; controls talk to boundaries, entities and other controls; entities talk only to controls. No actor↔entity, boundary↔entity, entity↔entity.

Legend used in the diagrams: `((Actor))`, `[/Boundary/]`, `{{Control}}`, `[(Entity)]`.

### 10.1 UC-SP-02 Submit Workshop Registration

```mermaid
flowchart LR
  STD((FILKOM Student)) --- B1[/RegistrationFormPage/]
  B1 --- C1{{RegistrationController}}
  C1 --- E1[(Workshop)]
  C1 --- E2[(Student)]
  C1 --- E3[(Registration)]
  C1 --- B2[/RegistrationConfirmation/]
  C1 --- B3[/RegistrationErrorMessage/]
  B2 --- STD
  B3 --- STD
```

### 10.2 UC-SP-04 Submit Workshop Attendance

```mermaid
flowchart LR
  PAR((Participant)) --- B1[/AttendanceFormPage/]
  B1 --- C1{{AttendanceController}}
  C1 --- E1[(Workshop)]
  C1 --- E2[(Registration)]
  C1 --- E3[(Attendance)]
  C1 --- B1
```

### 10.3 UC-SP-07/08/09/13 Verify and Finalize

```mermaid
flowchart LR
  ADM((Workshop Admin)) --- B1[/AttendanceAdminPanel/]
  B1 --- C1{{VerificationController}}
  C1 --- E1[(Attendance)]
  C1 --- E2[(Registration)]
  C1 --- E3[(Admin)]
  C1 --- B1
```

### 10.4 Boundary / Control / Entity table (all use cases)

| UC | Boundary | Control | Entities |
|---|---|---|---|
| UC-SP-01 [NEW] | `LoginPage`, `ActivateAccountPage` | `AuthController` | `User`, `Student`, `Admin` |
| UC-SP-02 / 10 / 11 / 12 | `RegistrationFormPage` | `RegistrationController` | `Workshop`, `Student`, `Registration` |
| UC-SP-03 [NEW] | `MyRegistrationsPage` | `RegistrationController` | `Registration`, `Workshop` |
| UC-SP-04 | `AttendanceFormPage` | `AttendanceController` | `Workshop`, `Registration`, `Attendance` |
| UC-SP-05 [NEW] | `WorkshopMaterialsPage` | `MaterialController` | `Workshop`, `Registration`, `WorkshopMaterial` |
| UC-SP-06 [NEW] | `MyParticipationPage` | `AttendanceController` | `Registration`, `Attendance`, `Workshop` |
| UC-SP-07 / 08 / 09 / 13 | `AttendanceAdminPanel` | `VerificationController` | `Attendance`, `Registration`, `Admin`, `Workshop` |
| UC-SP-14 [NEW] | `WorkshopAdminPage`, `WorkshopFormPage` | `WorkshopController` | `Workshop`, `Registration` |
| UC-SP-15 [NEW] | `MaterialAdminPage` | `MaterialController` | `WorkshopMaterial`, `Workshop`, `Admin` |

---

## 11. Sequence diagrams

Message names follow your Modul III tables (SD-SP-01…03). Mermaid is for planning; redraw in your report tool.

### 11.1 SD-SP-01 Submit Workshop Registration (AD-SP-01, UC-SP-02)

```mermaid
sequenceDiagram
  actor STD as FILKOM Student
  participant B as RegistrationFormPage
  participant C as RegistrationController
  participant W as Workshop
  participant S as Student
  participant R as Registration
  STD->>B: openRegistrationLink(workshop_id)
  B->>C: requestPrefill(nim, workshop_id)
  C->>W: getWorkshop(workshop_id)
  W-->>C: workshop + status
  C->>S: findByNIM(nim)
  S-->>C: profile
  C->>R: getHistory(nim)
  R-->>C: history[]
  C-->>B: showPrefilledForm(profile, history)
  STD->>B: submitRegistration(nim, details)
  B->>C: processRegistration(nim, workshop_id, details)
  C->>S: validateNIM(nim)
  S-->>C: valid / invalid
  C->>R: checkDuplicate(nim, workshop_id)
  R-->>C: exists true/false
  alt valid and not duplicate
    C->>R: saveRegistration(nim, workshop_id, details, now, REGISTERED)
    R-->>C: registration_id
    C-->>B: showConfirmation(registration_id)
  else invalid or duplicate
    C-->>B: showError(INVALID_NIM / DUPLICATE)
  end
```

### 11.2 SD-SP-02 Submit Workshop Attendance (AD-SP-02, UC-SP-04)

```mermaid
sequenceDiagram
  actor P as Participant
  participant B as AttendanceFormPage
  participant C as AttendanceController
  participant W as Workshop
  participant R as Registration
  participant A as Attendance
  P->>B: openAttendanceForm(workshop_id)
  P->>B: submitAttendance()
  B->>C: recordAttendance(nim, workshop_id)
  C->>W: checkSessionOngoing(workshop_id)
  W-->>C: ongoing true/false
  C->>R: matchRoster(nim, workshop_id)
  R-->>C: registration_id / not found
  C->>A: checkExisting(registration_id)
  A-->>C: exists true/false
  alt on roster and not yet checked in
    C->>A: saveAttendance(registration_id, now, PRESENT, false)
    A-->>C: attendance_id
    C-->>B: showAttendanceStatus(PRESENT)
  else not on roster
    C-->>B: showError(NOT_REGISTERED)
  else already checked in
    C-->>B: showMessage(ALREADY_RECORDED)
  end
```

### 11.3 SD-SP-03 Finalize Attendance List (AD-SP-03, UC-SP-09)

```mermaid
sequenceDiagram
  actor ADM as Workshop Admin
  participant B as AttendanceAdminPanel
  participant C as VerificationController
  participant A as Attendance
  participant R as Registration
  participant M as Admin
  ADM->>B: openAttendancePanel(workshop_id)
  B->>C: requestPresentList(workshop_id)
  C->>A: getPresentRecords(workshop_id)
  C->>R: getRoster(workshop_id)
  C->>C: verifyAgainstRoster(records, roster, workshop)
  C-->>B: showPresentList(matched, unmatched)
  opt unmatched entries
    ADM->>B: correctOrRemoveEntry(nim, action)
    B->>C: updateEntry(nim, workshop_id, action)
    C->>A: updateRecord(attendance_id, action)
  end
  ADM->>B: confirmFinalList()
  B->>C: finalizeAttendance(workshop_id, admin_id)
  C->>M: getAdmin(admin_id)
  C->>A: finalizeRecords(workshop_id, admin_id, true)
  C->>R: updateParticipationHistory(registration_ids, ATTENDED)
  C-->>B: showFinalizationResult("Attendance list finalized")
```

### 11.4 SD-SP-04 Login (UC-SP-01) [NEW]

```mermaid
sequenceDiagram
  actor U as User
  participant B as LoginPage
  participant C as AuthController
  participant X as User (entity)
  U->>B: submit(email, password)
  B->>C: login(email, password)
  C->>X: findByEmail(email)
  X-->>C: user / null
  alt valid
    C-->>B: token + user
  else invalid
    C-->>B: error INVALID_CREDENTIALS
  end
```

### 11.5 SD-SP-05 View Registration and Participation History (UC-SP-03, UC-SP-06) [NEW]

```mermaid
sequenceDiagram
  actor S as FILKOM Student
  participant B as MyParticipationPage
  participant C as AttendanceController
  participant R as Registration
  participant A as Attendance
  S->>B: openMyParticipation()
  B->>C: getMyParticipation(nim)
  C->>R: getHistory(nim)
  C->>A: getParticipationByNim(nim)
  C-->>B: showParticipation(items[])
```

### 11.6 SD-SP-06 View Schedule and Download Materials (UC-SP-05) [NEW]

```mermaid
sequenceDiagram
  actor P as Participant
  participant B as WorkshopMaterialsPage
  participant C as MaterialController
  participant W as Workshop
  participant R as Registration
  participant M as WorkshopMaterial
  P->>B: openWorkshop(workshop_id)
  B->>C: listMaterials(workshop_id, nim)
  C->>W: getWorkshop(workshop_id)
  C->>R: matchRoster(nim, workshop_id)
  alt eligible
    C->>M: listByWorkshop(workshop_id)
    C-->>B: showSchedule(workshop) + showMaterials(items[])
    P->>B: download(material_id)
    B->>C: downloadMaterial(material_id, nim)
    C-->>B: file stream
  else not eligible
    C-->>B: showError(MATERIAL_ACCESS_DENIED)
  end
```

---

## 12. Architecture

### 12.1 Layers (Boundary–Control–Entity, as in your class diagrams)

```
React pages (Boundary) ──HTTP /api──> routes (HTTP adapter) ──> controllers (Control) ──> models (Entity) ──> PostgreSQL
                                          │                           │
                                     middleware                   services (MaterialStorage, Clock)
```

- **Routes** only parse/validate input, call exactly one controller method, translate the result to HTTP.
- **Controllers** hold the business logic named in your pseudocode. They never touch `req`/`res`.
- **Models** hold SQL and map rows to objects. They are the only place with SQL.
- **Boundary** is the React side: pages call functions in `frontend/src/lib/*.js`.

### 12.2 Repository layout

```
sikom-workshop/
├── AGENTS.md                      # 10-line pointer to the docs below (see INSTRUCTIONS.md)
├── DESCRIPTION.md  MASTER_PROMPT.md  PROGRESS.md  BLOCKERS.md  INSTRUCTIONS.md
├── docker-compose.yml             # local Postgres
├── .env.example
├── db/
│   ├── migrations/001_init.sql  002_materials.sql ...
│   ├── seed/seed.sql              # students, admin, workshops
│   └── scripts/migrate.js  seed.js
├── backend/
│   ├── package.json  vitest.config.js
│   └── src/
│       ├── app.js  server.js  db.js  config.js
│       ├── middleware/   auth.js  roles.js  resolveActor.js  errorHandler.js  rateLimit.js
│       ├── routes/       auth.js  workshops.js  registrations.js  attendance.js  verification.js  materials.js
│       ├── controllers/  AuthController.js  WorkshopController.js  RegistrationController.js
│       │                 AttendanceController.js  VerificationController.js  MaterialController.js
│       ├── models/       User.js  Student.js  Admin.js  Workshop.js  Registration.js  Attendance.js  WorkshopMaterial.js
│       ├── services/     MaterialStorage.js  Clock.js
│       └── errors.js     # AppError + error code catalog (§13.3)
├── backend/test/
│   ├── unit/             controllers + models with a test DB
│   └── api/              supertest, one file per route
├── frontend/
│   └── src/
│       ├── main.jsx  App.jsx  routes.jsx
│       ├── lib/          api.js  auth.js  workshops.js  registrations.js  attendance.js  verification.js  materials.js
│       ├── components/   Field.jsx  Alert.jsx  RequireRole.jsx  Layout.jsx
│       └── pages/        Login.jsx  Workshops.jsx  Register.jsx  MyRegistrations.jsx  Attendance.jsx
│                         MyParticipation.jsx  WorkshopMaterials.jsx
│                         dashboard/  Workshops.jsx  WorkshopForm.jsx  Verification.jsx  Roster.jsx  Materials.jsx
└── docs/
    ├── TRACEABILITY.md  API.md  USER_STORIES.md  diagrams/
```

### 12.3 Configuration (`.env.example`)

```
DATABASE_URL=postgres://postgres:postgres@localhost:5432/sikom_workshop
JWT_SECRET=change-me
JWT_EXPIRES_IN=7d
PORT=4000
CORS_ORIGIN=http://localhost:5173
UPLOAD_DIR=./uploads
MAX_UPLOAD_MB=20
CHECKIN_GRACE_MINUTES=15
MATERIAL_ACCESS_MODE=registered      # registered | attended  (decision D-01)
ATTENDANCE_POLL_SECONDS=5
```

---

## 13. API contract

All responses are JSON. Errors are `{ "message": "<ERROR_CODE>" }` (§13.3). Auth is `Authorization: Bearer <JWT>`.

### 13.1 Endpoints

| # | Method & path | Auth | Purpose | UC / PC | Success | Errors |
|---|---|---|---|---|---|---|
| 1 | `POST /api/auth/login` | public | Sign in | UC-SP-01 / PC-SP-08 | 200 `{token,user}` | 400, 401 `INVALID_CREDENTIALS` |
| 2 | `POST /api/auth/activate` | public | Create password for an existing student e-mail | UC-SP-01 / PC-SP-09 | 201 `{token,user}` | 400, 404 `STUDENT_NOT_FOUND`, 409 `ACCOUNT_EXISTS` |
| 3 | `GET /api/auth/me` | any | Current user | UC-SP-01 / PC-SP-10 | 200 `{user}` | 401 |
| 4 | `GET /api/workshops` | public | List workshops (`?status=`) | UC-SP-02 / PC-SP-11 | 200 `[workshop]` | |
| 5 | `GET /api/workshops/:id` | public | Workshop detail | UC-SP-02,05 / PC-SP-12 | 200 `workshop` | 404 `WORKSHOP_NOT_FOUND` |
| 6 | `GET /api/registrations/prefill?workshopId=` | student | Pre-fill + history | UC-SP-02 / **PC-SP-01** | 200 `{profile,history}` | 404, 409 `REGISTRATION_CLOSED` |
| 7 | `POST /api/registrations` | student | Register `{workshopId, registrationDetails?}` | UC-SP-02 / **PC-SP-02** | 201 `{registrationId}` | 400 `INVALID_NIM`, 409 `DUPLICATE`, 409 `REGISTRATION_CLOSED`, 404 |
| 8 | `GET /api/registrations/me` | student | Registration history | UC-SP-03 / PC-SP-13 | 200 `[registration]` | |
| 9 | `POST /api/attendance` | student | Check in `{workshopId}` | UC-SP-04 / **PC-SP-03** | 201 `{status:"PRESENT",attendanceId}` | 409 `SESSION_NOT_ONGOING`, 404 `NOT_REGISTERED`, 409 `ALREADY_RECORDED` |
| 10 | `GET /api/participation/me` | student | Participation history | UC-SP-06 / PC-SP-14 | 200 `[item]` | |
| 11 | `GET /api/workshops/:id/materials` | student | List materials | UC-SP-05 / PC-SP-15 | 200 `{workshop,materials}` | 403 `MATERIAL_ACCESS_DENIED` |
| 12 | `GET /api/materials/:id/download` | student | Download | UC-SP-05 / PC-SP-16 | 200 file | 403, 404 `MATERIAL_NOT_FOUND` |
| 13 | `GET /api/verification/:workshopId/present` | admin | Live list, matched vs unmatched | UC-SP-07,08 / **PC-SP-04, 05** | 200 `{matchedList,unmatchedList}` | 404 |
| 14 | `POST /api/verification/:workshopId/entries` | admin | `{nim, action:"CORRECT"|"REMOVE"}` | UC-SP-09 / **PC-SP-06** | 200 `{status,matchedList,unmatchedList}` | 400, 404 `ENTRY_NOT_FOUND`, 409 `ALREADY_FINALIZED` |
| 15 | `POST /api/verification/:workshopId/finalize` | admin | Finalize | UC-SP-09,13 / **PC-SP-07** | 200 `{message,count}` | 409 `UNMATCHED_REMAIN`, 409 `WORKSHOP_NOT_ENDED`, 409 `ALREADY_FINALIZED` |
| 16 | `POST /api/admin/workshops` | admin | Create workshop | UC-SP-14 / PC-SP-17 | 201 | 400 `VALIDATION_ERROR` |
| 17 | `PATCH /api/admin/workshops/:id` | admin | Edit workshop | UC-SP-14 / PC-SP-18 | 200 | 400, 404 |
| 18 | `PATCH /api/admin/workshops/:id/status` | admin | `{status}` transition | UC-SP-14 / PC-SP-19 | 200 | 409 `INVALID_TRANSITION` |
| 19 | `GET /api/admin/workshops/:id/roster` | admin | Registered participants | UC-SP-14 / PC-SP-20 | 200 `[registration+student]` | |
| 20 | `POST /api/admin/workshops/:id/materials` | admin | Upload/add material | UC-SP-15 / PC-SP-21 | 201 | 400 |
| 21 | `DELETE /api/admin/materials/:id` | admin | Remove material | UC-SP-15 / PC-SP-22 | 204 | 404 |

> PC-SP-01…07 are your existing pseudocode IDs. **PC-SP-08…22 are new** — add them to Modul III §3.6 when you document the extra use cases.

### 13.2 Student identity rule (SR-10) [FIX]

In your report code, `nim` comes from the request body/query (`/prefill?nim=`, `POST /api/attendance {nim}`). That lets any visitor register or check in **any** NIM. In this system, student endpoints take the NIM from the signed-in user (via `resolveStudent` middleware, which maps `users.email` → `Student.email`). The controller signatures stay `(nim, workshopId, ...)` exactly as in your pseudocode; only the route changes where `nim` comes from.

### 13.3 Error code catalog

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Malformed input |
| `INVALID_NIM` | 400 | NIM not digits-only or no such student |
| `INVALID_CREDENTIALS` | 401 | Wrong e-mail or password |
| `UNAUTHORIZED` | 401 | Missing/invalid token |
| `FORBIDDEN` | 403 | Wrong role |
| `MATERIAL_ACCESS_DENIED` | 403 | Not eligible for this workshop's materials |
| `WORKSHOP_NOT_FOUND` | 404 | |
| `STUDENT_NOT_FOUND` | 404 | |
| `NOT_REGISTERED` | 404 | NIM not on the roster |
| `ENTRY_NOT_FOUND` | 404 | Unmatched entry not found |
| `MATERIAL_NOT_FOUND` | 404 | |
| `DUPLICATE` | 409 | Already registered for this workshop |
| `ACCOUNT_EXISTS` | 409 | |
| `REGISTRATION_CLOSED` | 409 | Workshop is not `REGISTRATION_OPEN` |
| `SESSION_NOT_ONGOING` | 409 | Workshop is not `ONGOING` |
| `ALREADY_RECORDED` | 409 | Already checked in |
| `UNMATCHED_REMAIN` | 409 | Cannot finalize with unmatched entries |
| `WORKSHOP_NOT_ENDED` | 409 | Finalize requires `ENDED` |
| `ALREADY_FINALIZED` | 409 | |
| `INVALID_TRANSITION` | 409 | Illegal status change |

---

## 14. State machines

### 14.1 Workshop status

```mermaid
stateDiagram-v2
  [*] --> REGISTRATION_OPEN : create (default)
  REGISTRATION_OPEN --> REGISTRATION_CLOSED : admin closes
  REGISTRATION_CLOSED --> REGISTRATION_OPEN : admin reopens
  REGISTRATION_OPEN --> ONGOING : admin starts session
  REGISTRATION_CLOSED --> ONGOING : admin starts session
  ONGOING --> ENDED : admin ends session
  ENDED --> [*]
```

| Status | Register | Check in | Finalize | Materials |
|---|---|---|---|---|
| REGISTRATION_OPEN | yes | no | no | per D-01 |
| REGISTRATION_CLOSED | no | no | no | per D-01 |
| ONGOING | no | **yes** | no | per D-01 |
| ENDED | no | no | **yes (once)** | per D-01 |

### 14.2 Registration status and Attendance record

```mermaid
stateDiagram-v2
  [*] --> REGISTERED : saveRegistration
  REGISTERED --> ATTENDED : finalize (verified PRESENT)
  REGISTERED --> ABSENT : finalize (no verified attendance)  %% D-03
```

Attendance: created `PRESENT, isVerified=false` → admin may `CORRECT` (→ `ABSENT`, still unverified) or `REMOVE` (row deleted) → on finalize PRESENT rows become `isVerified=true, verifiedBy, verifiedAt`.

---

## 15. Data model

### 15.1 ERD

```mermaid
erDiagram
  USERS ||--o| STUDENT : "links by email"
  USERS ||--o| ADMIN : "links by email"
  STUDENT ||--o{ REGISTRATION : makes
  WORKSHOP ||--o{ REGISTRATION : receives
  REGISTRATION ||--o| ATTENDANCE : "results in"
  ADMIN ||--o{ ATTENDANCE : verifies
  WORKSHOP ||--o{ WORKSHOPMATERIAL : has
  ADMIN ||--o{ WORKSHOPMATERIAL : uploads
  STUDENT { varchar nim PK }
  WORKSHOP { serial id PK }
  REGISTRATION { serial id PK }
  ATTENDANCE { serial id PK }
  ADMIN { serial id PK }
  WORKSHOPMATERIAL { serial id PK }
  USERS { serial id PK }
```

### 15.2 DDL (PostgreSQL) — corrected [FIX] version of Modul IV §4.1 plus new tables

> Column names keep your camelCase so the report stays traceable. In PostgreSQL unquoted identifiers fold to lowercase, so models must alias columns, as your SC04–SC07 code does: `SELECT fullName AS "fullName" ...`. Do not "fix" this by quoting names in the DDL.

```sql
-- 001_init.sql
CREATE TABLE users (                                   -- [NEW] sign-in accounts
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          VARCHAR(20) NOT NULL CHECK (role IN ('student','admin')),
  full_name     VARCHAR(100),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE Student (                                 -- [DOC DDL01]
  nim          VARCHAR(15)  NOT NULL PRIMARY KEY CHECK (nim ~ '^[0-9]+$'),
  fullName     VARCHAR(100) NOT NULL,
  email        VARCHAR(100) NOT NULL UNIQUE CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  studyProgram VARCHAR(100) NOT NULL
);

CREATE TABLE Admin (                                   -- [DOC DDL04] [FIX] id SERIAL
  id       SERIAL PRIMARY KEY,
  fullName VARCHAR(100) NOT NULL,
  email    VARCHAR(100) NOT NULL UNIQUE CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE Workshop (                                -- [DOC DDL02] + description
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  description TEXT NULL,                               -- [NEW]
  startTime   TIMESTAMPTZ NOT NULL,
  endTime     TIMESTAMPTZ NOT NULL,
  location    VARCHAR(150) NOT NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'REGISTRATION_OPEN'
              CHECK (status IN ('REGISTRATION_OPEN','REGISTRATION_CLOSED','ONGOING','ENDED')),
  CHECK (endTime > startTime)
);

CREATE TABLE Registration (                            -- [DOC DDL03] [FIX] status NOT NULL DEFAULT
  id                  SERIAL PRIMARY KEY,
  studentNim          VARCHAR(15) NOT NULL REFERENCES Student(nim),
  workshopId          INT NOT NULL REFERENCES Workshop(id),
  registrationDetails TEXT NULL,
  registeredAt        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status              VARCHAR(20) NOT NULL DEFAULT 'REGISTERED'
                      CHECK (status IN ('REGISTERED','ATTENDED','ABSENT')),
  UNIQUE (studentNim, workshopId)
);

CREATE TABLE Attendance (                              -- [DOC DDL05] + consistency check
  id             SERIAL PRIMARY KEY,
  registrationId INT NOT NULL UNIQUE REFERENCES Registration(id),
  checkedInAt    TIMESTAMPTZ NOT NULL,
  status         VARCHAR(20) NOT NULL CHECK (status IN ('PRESENT','ABSENT')),
  isVerified     BOOLEAN NOT NULL DEFAULT FALSE,
  verifiedBy     INT NULL REFERENCES Admin(id),
  verifiedAt     TIMESTAMPTZ NULL,
  CHECK ((isVerified = FALSE AND verifiedBy IS NULL AND verifiedAt IS NULL)
      OR (isVerified = TRUE  AND verifiedBy IS NOT NULL AND verifiedAt IS NOT NULL))
);

CREATE INDEX idx_registration_workshop ON Registration (workshopId);
CREATE INDEX idx_registration_student  ON Registration (studentNim, registeredAt DESC);

-- 002_materials.sql                                    -- [NEW]
CREATE TABLE WorkshopMaterial (
  id         SERIAL PRIMARY KEY,
  workshopId INT NOT NULL REFERENCES Workshop(id) ON DELETE CASCADE,
  title      VARCHAR(150) NOT NULL,
  fileName   VARCHAR(150) NOT NULL,
  filePath   VARCHAR(255) NOT NULL,
  fileType   VARCHAR(50)  NULL,
  uploadedBy INT NULL REFERENCES Admin(id) ON DELETE SET NULL,
  uploadedAt TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_material_workshop ON WorkshopMaterial (workshopId);
```

### 15.3 Seed data (all fictional — Modul I §1.5 requires anonymized data)

- 30 students with NIMs like `2451604071410xx`, fictional names and `@student.example` e-mails.
- 2 admins (`admin1@bcc.example`, `admin2@bcc.example`).
- 4 workshops, one in each status, so every screen has something to show.
- A few registrations and a few attendances so the verification panel has matched and unmatched rows.

---

## 16. Function name catalog

### 16.1 Controllers (Control) — names are fixed; do not rename

| Class | Method | PC | UC / SD | Status |
|---|---|---|---|---|
| `RegistrationController` | `requestPrefill(nim, workshopId)` | PC-SP-01 | UC-SP-02 / SD-SP-01 | [DOC] |
| | `processRegistration(nim, workshopId, registrationDetails)` | PC-SP-02 | UC-SP-02 / SD-SP-01 | [DOC] |
| | `getMyHistory(nim)` | PC-SP-13 | UC-SP-03 / SD-SP-05 | [NEW] |
| `AttendanceController` | `recordAttendance(nim, workshopId)` | PC-SP-03 | UC-SP-04 / SD-SP-02 | [DOC] |
| | `getMyParticipation(nim)` | PC-SP-14 | UC-SP-06 / SD-SP-05 | [NEW] |
| `VerificationController` | `requestPresentList(workshopId)` | PC-SP-04 | UC-SP-07 / SD-SP-03 | [DOC] |
| | `verifyAgainstRoster(presentRecords, roster, workshop)` | PC-SP-05 | UC-SP-08 | [DOC] [FIX B-05] |
| | `updateEntry(nim, workshopId, action)` | PC-SP-06 | UC-SP-09 | [DOC] |
| | `finalizeAttendance(workshopId, adminId)` | PC-SP-07 | UC-SP-09, 13 | [DOC] |
| `AuthController` | `login(email, password)` | PC-SP-08 | UC-SP-01 / SD-SP-04 | [NEW] |
| | `activate(email, password)` | PC-SP-09 | UC-SP-01 | [NEW] |
| | `me(userId)` | PC-SP-10 | UC-SP-01 | [NEW] |
| `WorkshopController` | `listWorkshops(filter)` | PC-SP-11 | UC-SP-02 | [NEW] |
| | `getWorkshop(id)` | PC-SP-12 | UC-SP-02, 05 | [NEW] |
| | `createWorkshop(data)` | PC-SP-17 | UC-SP-14 | [NEW] |
| | `updateWorkshop(id, data)` | PC-SP-18 | UC-SP-14 | [NEW] |
| | `changeStatus(id, nextStatus)` | PC-SP-19 | UC-SP-14 | [NEW] |
| | `getRoster(workshopId)` | PC-SP-20 | UC-SP-14 | [NEW] |
| `MaterialController` | `listMaterials(workshopId, nim)` | PC-SP-15 | UC-SP-05 / SD-SP-06 | [NEW] |
| | `downloadMaterial(materialId, nim)` | PC-SP-16 | UC-SP-05 | [NEW] |
| | `uploadMaterial(workshopId, file, adminId)` | PC-SP-21 | UC-SP-15 | [NEW] |
| | `deleteMaterial(materialId)` | PC-SP-22 | UC-SP-15 | [NEW] |

### 16.2 Models (Entity) — SQL lives here only

| Class | Methods |
|---|---|
| `Student` | `findByNIM(nim)`, `validateNIM(nim)`, `findByEmail(email)` |
| `Admin` | `getAdmin(adminId)`, `findByEmail(email)` |
| `User` | `findByEmail(email)`, `create({email, passwordHash, role, fullName})` |
| `Workshop` | `getWorkshop(id)`, `isRegistrationOpen()`, `checkSessionOngoing(id)`, `list(filter)`, `create(data)`, `update(id, data)`, `setStatus(id, status)` |
| `Registration` | `getHistory(nim)`, `checkDuplicate(nim, workshopId)`, `saveRegistration(nim, workshopId, details, registeredAt, status)`, `matchRoster(nim, workshopId)`, `getRoster(workshopId)`, `updateParticipationHistory(registrationIds, status)`, `markAbsentForUnattended(workshopId)` [D-03] |
| `Attendance` | `checkExisting(registrationId)`, `saveAttendance(registrationId, checkedInAt, status, isVerified)`, `getPresentRecords(workshopId)`, `updateRecord(attendanceId, action)`, `finalizeRecords(workshopId, adminId, isVerified)`, `getParticipationByNim(nim)`, `isFinalized(workshopId)` |
| `WorkshopMaterial` | `listByWorkshop(workshopId)`, `findById(id)`, `save(data)`, `remove(id)` |

### 16.3 Middleware, services

`requireAuth`, `requireRole(...roles)`, `resolveStudent` (sets `req.nim`), `resolveAdmin` (sets `req.adminId`), `errorHandler`, `rateLimit(opts)`, `MaterialStorage.save(file)`, `MaterialStorage.stream(path)`, `Clock.now()` (injectable for tests).

### 16.4 Frontend functions (`frontend/src/lib`)

`apiFetch(path, {method, token, body})`, `login`, `activate`, `getMe`, `listWorkshops`, `getWorkshop`, `requestPrefill(workshopId)`, `submitRegistration(body)`, `getMyRegistrations()`, `submitAttendance(body)`, `getMyParticipation()`, `getMaterials(workshopId)`, `downloadMaterial(id)`, `getPresentList(workshopId)`, `updateEntry(workshopId, payload)`, `finalizeAttendance(workshopId)`, `createWorkshop`, `updateWorkshop`, `changeWorkshopStatus`, `getRoster`, `uploadMaterial`, `deleteMaterial`.

### 16.5 Pages (Boundary classes)

`LoginPage`, `ActivateAccountPage`, `WorkshopListPage`, `RegistrationFormPage` (UI-SP-01/02), `MyRegistrationsPage`, `AttendanceFormPage` (UI-SP-03), `MyParticipationPage`, `WorkshopMaterialsPage`, `AttendanceAdminPanel` (UI-SP-04/05), `WorkshopAdminPage`, `WorkshopFormPage`, `RosterPage`, `MaterialAdminPage`.

---

## 17. Code snippets (what the finished code should look like)

> These follow your SC01–SC11 style. Treat them as the shape, not a copy-paste.

### 17.1 Auth + actor resolution (SR-10)

```js
// backend/src/middleware/resolveActor.js
import { pool } from '../db.js';

// Maps the signed-in user to a Student row (by e-mail) and exposes req.nim.
export async function resolveStudent(req, res, next) {
  const { rows } = await pool.query(
    'SELECT nim FROM Student WHERE LOWER(email) = LOWER($1)', [req.user.email]
  );
  if (rows.length === 0) return res.status(403).json({ message: 'FORBIDDEN' });
  req.nim = rows[0].nim;
  next();
}

// Same idea for admins (as resolveAdmin in SC11).
export async function resolveAdmin(req, res, next) {
  const { rows } = await pool.query(
    'SELECT id FROM Admin WHERE LOWER(email) = LOWER($1)', [req.user.email]
  );
  if (rows.length === 0) return res.status(403).json({ message: 'FORBIDDEN' });
  req.adminId = rows[0].id;
  next();
}
```

### 17.2 Route adapter (thin)

```js
// backend/src/routes/registrations.js  — PC-SP-01, PC-SP-02, PC-SP-13
import express from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { resolveStudent } from '../middleware/resolveActor.js';
import { RegistrationController } from '../controllers/RegistrationController.js';
import { AppError } from '../errors.js';

const router = express.Router();
router.use(requireAuth, requireRole('student'), resolveStudent);

router.get('/prefill', async (req, res) => {
  const workshopId = Number(req.query.workshopId);
  if (!Number.isInteger(workshopId)) throw new AppError('VALIDATION_ERROR');
  const out = await new RegistrationController(pool).requestPrefill(req.nim, workshopId);
  if (out === null) throw new AppError('WORKSHOP_NOT_FOUND');
  if (out.errorType) throw new AppError(out.errorType);
  res.json(out);
});

router.post('/', async (req, res) => {
  const { workshopId, registrationDetails } = req.body ?? {};
  if (!Number.isInteger(Number(workshopId))) throw new AppError('VALIDATION_ERROR');
  const out = await new RegistrationController(pool)
    .processRegistration(req.nim, Number(workshopId), registrationDetails ?? null);
  if (out.status === 'success') return res.status(201).json({ registrationId: out.registrationId });
  throw new AppError(out.errorType);               // errorHandler maps code → HTTP status
});

export default router;
```

### 17.3 Error catalog + handler

```js
// backend/src/errors.js
const STATUS = {
  VALIDATION_ERROR: 400, INVALID_NIM: 400, INVALID_CREDENTIALS: 401, UNAUTHORIZED: 401,
  FORBIDDEN: 403, MATERIAL_ACCESS_DENIED: 403,
  WORKSHOP_NOT_FOUND: 404, STUDENT_NOT_FOUND: 404, NOT_REGISTERED: 404,
  ENTRY_NOT_FOUND: 404, MATERIAL_NOT_FOUND: 404,
  DUPLICATE: 409, ACCOUNT_EXISTS: 409, REGISTRATION_CLOSED: 409, SESSION_NOT_ONGOING: 409,
  ALREADY_RECORDED: 409, UNMATCHED_REMAIN: 409, WORKSHOP_NOT_ENDED: 409,
  ALREADY_FINALIZED: 409, INVALID_TRANSITION: 409,
};
export class AppError extends Error {
  constructor(code) { super(code); this.code = code; this.status = STATUS[code] ?? 500; }
}

// backend/src/middleware/errorHandler.js
export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) return res.status(err.status).json({ message: err.code });
  console.error({ msg: err.message, path: req.path });   // never log NIM in full
  res.status(500).json({ message: 'INTERNAL_ERROR' });
}
```

(Use `express-async-errors` or a small `wrap(fn)` helper so thrown errors in async routes reach `errorHandler`.)

### 17.4 `RegistrationController.processRegistration` (PC-SP-02)

```js
// PC-SP-02 │ UC-SP-02 │ SD-SP-01 msg 8-13 │ STD-FR-02/03 │ SR-01..03 │ NFR-06
async processRegistration(nim, workshopId, registrationDetails) {
  const workshop = await this.workshop.getWorkshop(workshopId);
  if (workshop === null) return { status: 'failed', errorType: 'WORKSHOP_NOT_FOUND' };
  if (!workshop.isRegistrationOpen()) return { status: 'failed', errorType: 'REGISTRATION_CLOSED' };

  if (!(await this.student.validateNIM(nim)))
    return { status: 'failed', errorType: 'INVALID_NIM' };                 // Alt 1

  if (await this.registration.checkDuplicate(nim, workshopId))
    return { status: 'failed', errorType: 'DUPLICATE' };                   // Alt 2

  try {
    const registrationId = await this.registration.saveRegistration(
      nim, workshopId, registrationDetails, new Date(), 'REGISTERED');
    return { status: 'success', registrationId };
  } catch (e) {
    if (e.code === '23505') return { status: 'failed', errorType: 'DUPLICATE' }; // race: UNIQUE hit
    throw e;
  }
}
```

### 17.5 `AttendanceController.recordAttendance` (PC-SP-03)

```js
// PC-SP-03 │ UC-SP-04 │ SD-SP-02 │ STD-FR-04 │ SR-04/05 │ NFR-10
async recordAttendance(nim, workshopId) {
  if (!(await this.workshop.checkSessionOngoing(workshopId)))
    return { errorType: 'SESSION_NOT_ONGOING' };                           // [NEW] explicit code
  const registrationId = await this.registration.matchRoster(nim, workshopId);
  if (registrationId === null) return { errorType: 'NOT_REGISTERED' };
  if (await this.attendance.checkExisting(registrationId))
    return { messageType: 'ALREADY_RECORDED' };
  try {
    const attendanceId = await this.attendance.saveAttendance(
      registrationId, this.clock.now(), 'PRESENT', false);
    return { status: 'PRESENT', attendanceId };
  } catch (e) {
    if (e.code === '23505') return { messageType: 'ALREADY_RECORDED' };
    throw e;
  }
}
```

### 17.6 `VerificationController` — fixed `verifyAgainstRoster` and finalize (PC-SP-05, 07) [FIX B-05]

```js
async requestPresentList(workshopId) {
  const workshop = await this.workshop.getWorkshop(workshopId);            // [FIX] needed for time window
  if (workshop === null) throw new AppError('WORKSHOP_NOT_FOUND');
  const presentRecords = await this.attendance.getPresentRecords(workshopId);
  const roster = await this.registration.getRoster(workshopId);
  this.verifyAgainstRoster(presentRecords, roster, workshop);              // [FIX] pass workshop
  return { matchedList: this.matchedList, unmatchedList: this.unmatchedList };
}

// PC-SP-05 │ UC-SP-08 │ SD-SP-03 msg 5 │ ADM-FR-02 │ NFR-07
verifyAgainstRoster(presentRecords, roster, workshop) {
  const graceMs = Number(process.env.CHECKIN_GRACE_MINUTES ?? 15) * 60_000;
  const from = new Date(workshop.startTime).getTime() - graceMs;
  const to   = new Date(workshop.endTime).getTime()   + graceMs;
  const rosterIds = new Set(roster.map(r => r.id));
  const matched = [], unmatched = [];
  for (const rec of presentRecords) {
    const t = new Date(rec.checkedInAt).getTime();
    (rosterIds.has(rec.registrationId) && t >= from && t <= to ? matched : unmatched).push(rec);
  }
  this.matchedList = matched;                                              // [FIX] these two lines were missing
  this.unmatchedList = unmatched;                                          //       from the SC03 excerpt
}

// PC-SP-07 │ UC-SP-09, 13 │ SD-SP-03 msg 11-15 │ ADM-FR-03 │ NFR-11
async finalizeAttendance(workshopId, adminId) {
  const workshop = await this.workshop.getWorkshop(workshopId);
  if (workshop === null) throw new AppError('WORKSHOP_NOT_FOUND');
  if (workshop.status !== 'ENDED') throw new AppError('WORKSHOP_NOT_ENDED');
  if (await this.attendance.isFinalized(workshopId)) throw new AppError('ALREADY_FINALIZED');

  await this.requestPresentList(workshopId);
  if (this.unmatchedList.length > 0) throw new AppError('UNMATCHED_REMAIN');
  const admin = await this.admin.getAdmin(adminId);
  if (admin === null) throw new AppError('FORBIDDEN');

  const client = await this.pool.connect();
  try {
    await client.query('BEGIN');
    const count = await new Attendance(client).finalizeRecords(workshopId, admin.id, true);
    const reg = new Registration(client);
    await reg.updateParticipationHistory(this.matchedList.map(r => r.registrationId), 'ATTENDED');
    await reg.markAbsentForUnattended(workshopId);                         // [D-03]
    await client.query('COMMIT');
    return { message: 'Attendance list finalized', count };
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }
}
```

### 17.7 Material access gate (UC-SP-05, D-01)

```js
// PC-SP-15/16 │ UC-SP-05 │ STD-FR-05 │ SR-06 │ NFR-13
async #assertEligible(nim, workshopId) {
  const regId = await this.registration.matchRoster(nim, workshopId);
  if (regId === null) throw new AppError('MATERIAL_ACCESS_DENIED');
  if (process.env.MATERIAL_ACCESS_MODE === 'attended') {
    const reg = await this.registration.findById(regId);
    if (reg.status !== 'ATTENDED') throw new AppError('MATERIAL_ACCESS_DENIED');
  }
}
```

### 17.8 Workshop status transitions (SR-07)

```js
const ALLOWED = {
  REGISTRATION_OPEN:   ['REGISTRATION_CLOSED', 'ONGOING'],
  REGISTRATION_CLOSED: ['REGISTRATION_OPEN', 'ONGOING'],
  ONGOING:             ['ENDED'],
  ENDED:               [],
};
async changeStatus(id, next) {
  const w = await this.workshop.getWorkshop(id);
  if (w === null) throw new AppError('WORKSHOP_NOT_FOUND');
  if (!ALLOWED[w.status].includes(next)) throw new AppError('INVALID_TRANSITION');
  await this.workshop.setStatus(id, next);
  return { id, status: next };
}
```

### 17.9 Frontend: authenticated check-in (UI-SP-03)

```jsx
// frontend/src/pages/Attendance.jsx
const ERRORS = {
  SESSION_NOT_ONGOING: 'The session is not ongoing, check-in is closed.',
  NOT_REGISTERED: 'You are not on the registered list of this workshop.',
  ALREADY_RECORDED: 'Your attendance has already been recorded.',
};
export default function Attendance() {
  const { workshopId } = useParams();
  const { token } = useAuth();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  async function checkIn() {
    setError(''); setResult(null);
    try { setResult(await submitAttendance(token, { workshopId })); }   // NIM comes from the token
    catch (err) { setError(ERRORS[err.message] ?? err.message); }
  }
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Workshop check-in</h1>
      <button onClick={checkIn} className="mt-6 w-full rounded-xl bg-zinc-900 py-4 text-white">Check in</button>
      {error && <div role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {result && <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
        Attendance recorded. Waiting for organizer verification.</p>}
    </main>
  );
}
```

### 17.10 Test shapes

```js
// backend/test/api/registrations.test.js
it('blocks a duplicate registration (UC-SP-02 Alt 2)', async () => {
  const { token } = await loginAs('student1@student.example');
  await post('/api/registrations', token, { workshopId: OPEN_WS }).expect(201);
  const res = await post('/api/registrations', token, { workshopId: OPEN_WS }).expect(409);
  expect(res.body.message).toBe('DUPLICATE');
});
it('allows exactly one of two concurrent submits', async () => {
  const results = await Promise.all([submit(), submit()]);
  expect(results.filter(r => r.status === 201)).toHaveLength(1);
});
it('rejects check-in when the session is not ongoing', async () => { /* 409 SESSION_NOT_ONGOING */ });
it('cannot finalize with unmatched entries', async () => { /* 409 UNMATCHED_REMAIN */ });
it('finalize is atomic: rollback leaves no verified rows', async () => { /* inject failure */ });
```

---

## 18. Test plan and traceability

### 18.1 Test matrix

| Test ID | Covers | Type |
|---|---|---|
| T-REG-01 | UC-SP-02 main flow: pre-fill + register → 201 | API |
| T-REG-02 | UC-SP-02 Alt 1: invalid NIM → `INVALID_NIM` | unit |
| T-REG-03 | UC-SP-02 Alt 2: duplicate → `DUPLICATE` | API |
| T-REG-04 | Race: concurrent duplicate → one row (SR-08) | API |
| T-REG-05 | Closed registration → `REGISTRATION_CLOSED` | unit |
| T-ATT-01 | UC-SP-04 main flow → `PRESENT`, `isVerified=false` | API |
| T-ATT-02 | Not on roster → `NOT_REGISTERED` | API |
| T-ATT-03 | Already checked in → `ALREADY_RECORDED` | API |
| T-ATT-04 | Session not ongoing → `SESSION_NOT_ONGOING` | API |
| T-VER-01 | Matched vs unmatched split incl. time window + grace | unit |
| T-VER-02 | `CORRECT` and `REMOVE` actions, only on unverified rows | unit |
| T-VER-03 | Finalize blocked by unmatched / not ended / already finalized | API |
| T-VER-04 | Finalize writes verifiedBy/At and sets ATTENDED/ABSENT atomically | API |
| T-MAT-01 | Eligible student lists and downloads; ineligible gets 403 | API |
| T-AUTH-01 | Student cannot call admin endpoints (403); no token → 401 | API |
| T-AUTH-02 | Student cannot act on another NIM (SR-10) | API |
| T-E2E-01 | Happy path: activate → register → admin starts → check in → end → finalize → history shows ATTENDED | E2E |

### 18.2 Requirement → code traceability (SP subset)

| UR | FR / NFR | UC | SD | PC | Code | Test |
|---|---|---|---|---|---|---|
| STD-UR-01 | STD-FR-01 | UC-SP-01, 02 | — | PC-SP-11, 12 | `WorkshopController`, `WorkshopListPage` | T-REG-01 |
| STD-UR-02 | STD-FR-02, NFR-06 | UC-SP-02, 10 | SD-SP-01 | PC-SP-01, 02 | `RegistrationController` | T-REG-01…05 |
| STD-UR-03 | STD-FR-03 | UC-SP-11, 12 | SD-SP-01 | PC-SP-02 | `RegistrationFormPage` | T-REG-02, 03 |
| STD-UR-04 | STD-FR-04 | UC-SP-04 | SD-SP-02 | PC-SP-03 | `AttendanceController` | T-ATT-01…04 |
| STD-UR-05 | STD-FR-05 | UC-SP-05 | SD-SP-06 | PC-SP-15, 16 | `MaterialController` | T-MAT-01 |
| ADM-UR-01 | ADM-FR-01, NFR-09 | UC-SP-07 | SD-SP-03 | PC-SP-04 | `VerificationController.requestPresentList` | T-VER-01 |
| ADM-UR-02 | ADM-FR-02, NFR-07 | UC-SP-08 | SD-SP-03 | PC-SP-05, 06 | `verifyAgainstRoster`, `updateEntry` | T-VER-01, 02 |
| ADM-UR-03 | ADM-FR-03, NFR-11 | UC-SP-09, 13 | SD-SP-03 | PC-SP-07 | `finalizeAttendance` | T-VER-03, 04 |
| STD-UR-06 | STD-FR-06 | UC-SP-03 | SD-SP-05 | PC-SP-13 | `getMyHistory` | T-REG-01 |
| STD-UR-07 | STD-FR-07 | UC-SP-06 | SD-SP-05 | PC-SP-14 | `getMyParticipation` | T-E2E-01 |
| ADM-UR-04 | ADM-FR-04, SR-07 | UC-SP-14 | — | PC-SP-17…20 | `WorkshopController` | status tests |
| ADM-UR-05 | ADM-FR-05 | UC-SP-15 | — | PC-SP-21, 22 | `MaterialController` | T-MAT-01 |
| AUTH-UR-01 | AUTH-FR-01…03, NFR-13 | UC-SP-01 | SD-SP-04 | PC-SP-08…10 | `AuthController`, middleware | T-AUTH-01, 02 |

---

## 19. Merge checklist (for when SIKOM absorbs this module)

1. Delete this module's `routes/auth.js`, `AuthController`, `User` model; import the shared auth.
2. Widen the `users.role` CHECK to the union of all modules' roles; keep `student` and `admin`.
3. Mount routes: `app.use('/api/registrations', ...)`, `/api/attendance`, `/api/verification`, `/api/workshops`, `/api/materials`, `/api/admin/workshops`.
4. Keep `WorkshopMaterial` separate and reachable only through `MaterialStorage`.
5. Rename nothing in controllers/models; names already match the reports.
6. Re-run `docs/TRACEABILITY.md` check and the full test suite against the merged DB.
7. Expose `Attendance` / `Registration` through read-only queries if the larger system needs workshop attendance data.

---

## 20. Glossary

| Term | Meaning |
|---|---|
| NIM | Nomor Induk Mahasiswa, the student ID; digits only |
| Roster | The set of registrations for one workshop |
| Check-in | A student's attendance submission during a session |
| Unmatched | A check-in that is not on the roster or is outside the session time window |
| Finalize | The admin's confirmation that makes the attendance list official |
| BCE | Boundary–Control–Entity |
| PC / SD / AD / UC | Pseudocode / Sequence / Activity / Use Case IDs from your reports |
