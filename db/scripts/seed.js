import { Pool } from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const SEED_SQL = path.resolve(process.cwd(), 'db/seed/seed.sql');
const SALT_ROUNDS = 10;

async function hash(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Reference data (students, admins, workshops, materials) — idempotent.
    const sql = fs.readFileSync(SEED_SQL, 'utf8');
    await client.query(sql);

    // 2. Re-runnable: clear transactional/auth data before inserting samples.
    await client.query('TRUNCATE Attendance, Registration, users RESTART IDENTITY CASCADE');

    // 3. Dev accounts (INSTRUCTIONS.md §6).
    const studentHash = await hash('Password123!');
    const adminHash = await hash('Password123!');
    await client.query(
      'INSERT INTO users (email, password_hash, role, full_name) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash',
      ['student1@student.example', studentHash, 'student', 'Dev Student']
    );
    await client.query(
      'INSERT INTO users (email, password_hash, role, full_name) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash',
      ['admin1@bcc.example', adminHash, 'admin', 'Bambang Pamungkas']
    );

    // 4. Sample registrations (student1 -> WS1 open, WS3 ongoing, WS4 ended).
    const regs = [
      ['245160407141001', 1, null],
      ['245160407141001', 3, null],
      ['245160407141001', 4, null],
      ['245160407141002', 1, null],
      ['245160407141003', 3, null],
    ];
    for (const [nim, ws, details] of regs) {
      await client.query(
        'INSERT INTO Registration (studentNim, workshopId, registrationDetails, registeredAt, status) VALUES ($1,$2,$3,NOW(),\'REGISTERED\')',
        [nim, ws, details]
      );
    }

    // 5. Sample attendance: student1 checked in to WS3 (ongoing), verified.
    const { rows: regRows } = await client.query(
      "SELECT id FROM Registration WHERE studentNim='245160407141001' AND workshopId=3"
    );
    if (regRows.length > 0) {
      await client.query(
        'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified, verifiedBy, verifiedAt) VALUES ($1,NOW(),\'PRESENT\',TRUE,1,NOW())',
        [regRows[0].id]
      );
    }

    await client.query('COMMIT');
    // eslint-disable-next-line no-console
    console.log('seed complete');
  } catch (e) {
    await client.query('ROLLBACK');
    // eslint-disable-next-line no-console
    console.error('seed failed:', e.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
