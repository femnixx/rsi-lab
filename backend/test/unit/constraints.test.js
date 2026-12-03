import { describe, it, expect, beforeEach } from 'vitest';
import { testPool, resetTables } from '../helpers/db.js';

const PG_UNIQUE_VIOLATION = '23505';
const PG_CHECK_VIOLATION = '23514';

async function insertFixture(pool) {
  await pool.query(
    'INSERT INTO Student (nim, fullName, email, studyProgram) VALUES (\'245160407141001\',\'Asep\',\'student1@student.example\',\'Informatika\') ON CONFLICT (nim) DO NOTHING'
  );
  const { rows: wsRows } = await pool.query(
    'INSERT INTO Workshop (title, startTime, endTime, location, status) VALUES (\'WS\',\'2026-12-10T01:00:00Z\',\'2026-12-10T09:00:00Z\',\'Lab A\',\'REGISTRATION_OPEN\') RETURNING id'
  );
  const workshopId = wsRows[0].id;
  const { rows } = await pool.query(
    'INSERT INTO Registration (studentNim, workshopId, status) VALUES ($1,$2,\'REGISTERED\') RETURNING id',
    ['245160407141001', workshopId]
  );
  return { registrationId: rows[0].id, workshopId };
}

async function expectPgError(pool, fn, code) {
  try {
    await fn();
    throw new Error('expected Postgres error');
  } catch (e) {
    expect(e.code).toBe(code);
  }
}

describe('database constraints', () => {
  beforeEach(async () => {
    await resetTables(testPool);
  });

  it('blocks duplicate registration for same student+workshop (UNIQUE)', async () => {
    const { registrationId, workshopId } = await insertFixture(testPool);
    await expectPgError(
      testPool,
      () =>
        testPool.query(
          'INSERT INTO Registration (studentNim, workshopId, status) VALUES ($1,$2,\'REGISTERED\')',
          ['245160407141001', workshopId]
        ),
      PG_UNIQUE_VIOLATION
    );
    // original row still present
    const { rows } = await testPool.query('SELECT count(*) AS c FROM Registration WHERE id = $1', [
      registrationId,
    ]);
    expect(Number(rows[0].c)).toBe(1);
  });

  it('enforces attendance 1:1 per registration (UNIQUE registrationId)', async () => {
    const { registrationId } = await insertFixture(testPool);
    await testPool.query('INSERT INTO Attendance (registrationId, checkedInAt, status) VALUES ($1,NOW(),\'PRESENT\')', [
      registrationId,
    ]);
    await expectPgError(
      testPool,
      () =>
        testPool.query('INSERT INTO Attendance (registrationId, checkedInAt, status) VALUES ($1,NOW(),\'PRESENT\')', [
          registrationId,
        ]),
      PG_UNIQUE_VIOLATION
    );
  });

  it('enforces verified consistency CHECK (isVerified<->verifiedBy/verifiedAt)', async () => {
    const { registrationId } = await insertFixture(testPool);
    await expectPgError(
      testPool,
      () =>
        testPool.query(
          'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified, verifiedBy, verifiedAt) VALUES ($1,NOW(),\'PRESENT\',TRUE,NULL,NULL)',
          [registrationId]
        ),
      PG_CHECK_VIOLATION
    );
  });
});
