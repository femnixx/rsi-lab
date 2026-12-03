import { createPool } from '../../src/db.js';
import bcrypt from 'bcryptjs';

const TEST_URL = process.env.TEST_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/sikom_workshop_test';

export const testPool = createPool(TEST_URL);

const SALT_ROUNDS = 10;

export async function seedReferenceData(pool = testPool) {
  await pool.query(
    'INSERT INTO Student (nim, fullName, email, studyProgram) VALUES (\'245160407141001\',\'Asep Kurniawan\',\'student1@student.example\',\'Informatika\') ON CONFLICT (nim) DO NOTHING'
  );
  await pool.query(
    'INSERT INTO Student (nim, fullName, email, studyProgram) VALUES (\'245160407141002\',\'Budi Santoso\',\'245160407141002@student.example\',\'Informatika\') ON CONFLICT (nim) DO NOTHING'
  );
  await pool.query(
    'INSERT INTO Admin (fullName, email) VALUES (\'Bambang Pamungkas\',\'admin1@bcc.example\') ON CONFLICT (email) DO NOTHING'
  );
  await pool.query(
    'INSERT INTO Workshop (title, startTime, endTime, location, status) VALUES (\'Open WS\',\'2026-12-10T01:00:00Z\',\'2026-12-10T09:00:00Z\',\'Lab A\',\'REGISTRATION_OPEN\') ON CONFLICT (id) DO NOTHING'
  );
  await pool.query(
    'INSERT INTO Workshop (title, startTime, endTime, location, status) VALUES (\'Ongoing WS\',\'2026-12-05T01:00:00Z\',\'2026-12-05T09:00:00Z\',\'Lab C\',\'ONGOING\') ON CONFLICT (id) DO NOTHING'
  );
  await pool.query(
    'INSERT INTO Workshop (title, startTime, endTime, location, status) VALUES (\'Closed WS\',\'2026-11-20T01:00:00Z\',\'2026-11-20T09:00:00Z\',\'Lab B\',\'REGISTRATION_CLOSED\') ON CONFLICT (id) DO NOTHING'
  );
  await pool.query(
    'INSERT INTO Workshop (title, startTime, endTime, location, status) VALUES (\'Ended WS\',\'2026-11-15T01:00:00Z\',\'2026-11-15T09:00:00Z\',\'Lab D\',\'ENDED\') ON CONFLICT (id) DO NOTHING'
  );
  const studentHash = await bcrypt.hash('Password123!', SALT_ROUNDS);
  const adminHash = await bcrypt.hash('Password123!', SALT_ROUNDS);
  await pool.query(
    'INSERT INTO users (email, password_hash, role, full_name) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO NOTHING',
    ['student1@student.example', studentHash, 'student', 'Dev Student']
  );
  await pool.query(
    'INSERT INTO users (email, password_hash, role, full_name) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO NOTHING',
    ['admin1@bcc.example', adminHash, 'admin', 'Bambang Pamungkas']
  );
}

export async function resetTables(pool = testPool) {
  await pool.query('TRUNCATE TABLE Attendance, Registration, WorkshopMaterial, Workshop, Student, Admin, users CASCADE');
}

export async function closeTestPool() {
  await testPool.end();
}
