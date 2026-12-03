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

-- schema_migrations (used by migrate.js)
CREATE TABLE IF NOT EXISTS schema_migrations (
  version       VARCHAR(255) PRIMARY KEY,
  applied_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
