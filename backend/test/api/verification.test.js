import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { testPool, resetTables, seedReferenceData } from '../helpers/db.js';
import { VerificationController } from '../../src/controllers/VerificationController.js';
import { Registration } from '../../src/models/Registration.js';

const ADMIN_EMAIL = 'admin1@bcc.example';
const PASSWORD = 'Password123!';
const STUDENT_NIM = '245160407141001';

async function loginAs(email = ADMIN_EMAIL, password = PASSWORD) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  expect(res.status).toBe(200);
  return res.body.token;
}

async function getWorkshopByStatus(pool, status) {
  const { rows } = await pool.query("SELECT id FROM Workshop WHERE status = $1 LIMIT 1", [status]);
  expect(rows.length).toBeGreaterThan(0);
  return rows[0].id;
}

async function ensureRegistered(pool, nim, workshopId) {
  let regId;
  const { rows } = await pool.query(
    'SELECT id FROM Registration WHERE studentNim = $1 AND workshopId = $2 LIMIT 1',
    [nim, workshopId]
  );
  if (rows.length > 0) {
    regId = rows[0].id;
  } else {
    const r = await pool.query(
      'INSERT INTO Registration (studentNim, workshopId, status) VALUES ($1, $2, \'REGISTERED\') RETURNING id',
      [nim, workshopId]
    );
    regId = r.rows[0].id;
  }
  return regId;
}

async function getAdminId(pool) {
  const { rows } = await pool.query('SELECT id FROM Admin WHERE email = $1 LIMIT 1', [ADMIN_EMAIL]);
  expect(rows.length).toBeGreaterThan(0);
  return rows[0].id;
}

describe('T-VER-01 UC-SP-08: verifyAgainstRoster grace window + matched/unmatched split (unit)', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('splits present records into matched/unmatched within grace window', async () => {
    const wsId = await getWorkshopByStatus(testPool, 'ONGOING');
    const { rows: wsRows } = await testPool.query(
      'SELECT id, startTime AS "startTime", endTime AS "endTime" FROM Workshop WHERE id = $1',
      [wsId]
    );
    const workshop = wsRows[0];
    const startTime = new Date(workshop.startTime).getTime();

    // Student 1: check-in inside grace window → matched
    const regId1 = await ensureRegistered(testPool, STUDENT_NIM, wsId);
    const beforeStart = new Date(startTime - 5 * 60_000).toISOString();
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified) VALUES ($1, $2, \'PRESENT\', FALSE)',
      [regId1, beforeStart]
    );

    // Student 2: check-in way outside grace window → unmatched
    const regId2 = await ensureRegistered(testPool, '245160407141002', wsId);
    const wayBefore = new Date(startTime - 120 * 60_000).toISOString();
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified) VALUES ($1, $2, \'PRESENT\', FALSE)',
      [regId2, wayBefore]
    );

    const ctrl = new VerificationController(testPool);
    const { rows: presentRows } = await testPool.query(
      'SELECT id, registrationId AS "registrationId", checkedInAt AS "checkedInAt", status, isVerified FROM Attendance WHERE registrationId IN ($1, $2) ORDER BY checkedInAt',
      [regId1, regId2]
    );
    const roster = await new Registration(testPool).getRoster(wsId);
    ctrl.verifyAgainstRoster(presentRows, roster, workshop);

    expect(ctrl.matchedList.length).toBe(1);
    expect(ctrl.unmatchedList.length).toBe(1);
    expect(ctrl.matchedList[0].registrationId).toBe(regId1);
    expect(ctrl.unmatchedList[0].registrationId).toBe(regId2);
  });

  it('matched list empty when no check-ins', async () => {
    const wsId = await getWorkshopByStatus(testPool, 'ONGOING');
    const { rows: wsRows } = await testPool.query(
      'SELECT id, startTime AS "startTime", endTime AS "endTime" FROM Workshop WHERE id = $1',
      [wsId]
    );
    const workshop = wsRows[0];
    const ctrl = new VerificationController(testPool);
    const roster = await new Registration(testPool).getRoster(wsId);
    ctrl.verifyAgainstRoster([], roster, workshop);
    expect(ctrl.matchedList).toEqual([]);
    expect(ctrl.unmatchedList).toEqual([]);
  });
});

describe('T-VER-02 UC-SP-08/09: updateEntry CORRECT/REMOVE only on unverified rows (unit)', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('CORRECT updates unverified row', async () => {
    const wsId = await getWorkshopByStatus(testPool, 'ONGOING');
    const regId = await ensureRegistered(testPool, STUDENT_NIM, wsId);
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified) VALUES ($1, NOW(), \'PRESENT\', FALSE)',
      [regId]
    );
    const ctrl = new VerificationController(testPool);
    const out = await ctrl.updateEntry(STUDENT_NIM, wsId, 'CORRECT');
    expect(out.status).toBe('ok');
    expect(out.action).toBe('CORRECT');
  });

  it('REMOVE deletes unverified row', async () => {
    const wsId = await getWorkshopByStatus(testPool, 'ONGOING');
    const regId = await ensureRegistered(testPool, STUDENT_NIM, wsId);
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified) VALUES ($1, NOW(), \'PRESENT\', FALSE)',
      [regId]
    );
    const ctrl = new VerificationController(testPool);
    const out = await ctrl.updateEntry(STUDENT_NIM, wsId, 'REMOVE');
    expect(out.status).toBe('ok');
    expect(out.action).toBe('REMOVE');
    const { rows } = await testPool.query('SELECT 1 FROM Attendance WHERE registrationId = $1', [regId]);
    expect(rows.length).toBe(0);
  });

  it('cannot update verified row', async () => {
    const adminId = await getAdminId(testPool);
    const wsId = await getWorkshopByStatus(testPool, 'ONGOING');
    const regId = await ensureRegistered(testPool, STUDENT_NIM, wsId);
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified, verifiedBy, verifiedAt) VALUES ($1, NOW(), \'PRESENT\', TRUE, $2, NOW())',
      [regId, adminId]
    );
    const ctrl = new VerificationController(testPool);
    const out = await ctrl.updateEntry(STUDENT_NIM, wsId, 'CORRECT');
    expect(out.errorType).toBe('ENTRY_NOT_FOUND');
  });

  it('invalid action throws VALIDATION_ERROR', async () => {
    const ctrl = new VerificationController(testPool);
    await expect(ctrl.updateEntry(STUDENT_NIM, 1, 'INVALID')).rejects.toThrow();
  });
});

describe('T-VER-03 UC-SP-09: finalize blocked by unmatched / not ended / already finalized (API)', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('finalize blocked when workshop not ENDED', async () => {
    const token = await loginAs();
    const wsId = await getWorkshopByStatus(testPool, 'ONGOING');
    await ensureRegistered(testPool, STUDENT_NIM, wsId);
    const res = await request(app)
      .post(`/api/verification/${wsId}/finalize`)
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('WORKSHOP_NOT_ENDED');
  });

  it('finalize blocked when already finalized', async () => {
    const adminId = await getAdminId(testPool);
    const token = await loginAs();
    const wsId = await getWorkshopByStatus(testPool, 'ENDED');
    const regId = await ensureRegistered(testPool, STUDENT_NIM, wsId);
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified, verifiedBy, verifiedAt) VALUES ($1, NOW(), \'PRESENT\', TRUE, $2, NOW())',
      [regId, adminId]
    );
    const res = await request(app)
      .post(`/api/verification/${wsId}/finalize`)
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('ALREADY_FINALIZED');
  });
});

describe('T-VER-04 UC-SP-09/13: finalize writes verifiedBy/At and sets ATTENDED/ABSENT atomically (API)', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('finalize sets verifiedBy/verifiedAt and ATTENDED status', async () => {
    const token = await loginAs();
    const wsId = await getWorkshopByStatus(testPool, 'ENDED');

    const regId = await ensureRegistered(testPool, STUDENT_NIM, wsId);
    const { rows: wsRows } = await testPool.query(
      'SELECT startTime AS "startTime" FROM Workshop WHERE id = $1',
      [wsId]
    );
    const withinWindow = new Date(new Date(wsRows[0].startTime).getTime()).toISOString();
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified) VALUES ($1, $2, \'PRESENT\', FALSE)',
      [regId, withinWindow]
    );

    const res = await request(app)
      .post(`/api/verification/${wsId}/finalize`)
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Attendance list finalized');

    const { rows: attRows } = await testPool.query(
      'SELECT isVerified AS "isVerified", verifiedBy AS "verifiedBy", verifiedAt AS "verifiedAt" FROM Attendance WHERE registrationId = $1',
      [regId]
    );
    expect(attRows[0].isVerified).toBe(true);
    const adminId = await getAdminId(testPool);
    expect(attRows[0].verifiedBy).toBe(adminId);
    expect(attRows[0].verifiedAt).toBeDefined();

    const { rows: regAfter } = await testPool.query(
      'SELECT status FROM Registration WHERE id = $1',
      [regId]
    );
    expect(regAfter[0].status).toBe('ATTENDED');
  });

  it('second finalize → ALREADY_FINALIZED', async () => {
    const token = await loginAs();
    const wsId = await getWorkshopByStatus(testPool, 'ENDED');

    const regId = await ensureRegistered(testPool, STUDENT_NIM, wsId);
    const { rows: wsRows } = await testPool.query(
      'SELECT startTime AS "startTime" FROM Workshop WHERE id = $1',
      [wsId]
    );
    const withinWindow = new Date(new Date(wsRows[0].startTime).getTime()).toISOString();
    await testPool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified) VALUES ($1, $2, \'PRESENT\', FALSE)',
      [regId, withinWindow]
    );

    const first = await request(app)
      .post(`/api/verification/${wsId}/finalize`)
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(first.status).toBe(200);

    const second = await request(app)
      .post(`/api/verification/${wsId}/finalize`)
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(second.status).toBe(409);
    expect(second.body.message).toBe('ALREADY_FINALIZED');
  });
});
