import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { testPool, resetTables, seedReferenceData } from '../helpers/db.js';

const STUDENT_EMAIL = 'student1@student.example';
const PASSWORD = 'Password123!';

async function loginAs(email = STUDENT_EMAIL, password = PASSWORD) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  expect(res.status).toBe(200);
  return res.body.token;
}

async function getOngoingWorkshopId() {
  const { rows } = await testPool.query('SELECT id FROM Workshop WHERE status = \'ONGOING\' LIMIT 1');
  expect(rows.length).toBeGreaterThan(0);
  return rows[0].id;
}

async function getRegistrationForWorkshop(nim, workshopId) {
  const { rows } = await testPool.query(
    'SELECT id FROM Registration WHERE studentNim = $1 AND workshopId = $2 LIMIT 1',
    [nim, workshopId]
  );
  return rows[0] ? rows[0].id : null;
}

async function ensureRegistered(nim, workshopId) {
  let regId = await getRegistrationForWorkshop(nim, workshopId);
  if (!regId) {
    const { rows } = await testPool.query(
      'INSERT INTO Registration (studentNim, workshopId, status) VALUES ($1, $2, \'REGISTERED\') RETURNING id',
      [nim, workshopId]
    );
    regId = rows[0].id;
  }
  return regId;
}

describe('T-ATT-01 UC-SP-04 main flow → PRESENT, isVerified=false', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('check-in for ongoing workshop returns PRESENT', async () => {
    const token = await loginAs();
    const wsId = await getOngoingWorkshopId();
    await ensureRegistered('245160407141001', wsId);
    const res = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('PRESENT');
    expect(res.body.attendanceId).toBeDefined();
  });

  it('check-in records isVerified=false', async () => {
    const token = await loginAs();
    const wsId = await getOngoingWorkshopId();
    await ensureRegistered('245160407141001', wsId);
    await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    const regId = await getRegistrationForWorkshop('245160407141001', wsId);
    const { rows } = await testPool.query(
      'SELECT isVerified AS "isVerified" FROM Attendance WHERE registrationId = $1', [regId]
    );
    expect(rows.length).toBe(1);
    expect(rows[0].isVerified).toBe(false);
  });
});

describe('T-ATT-02 UC-SP-04 Alt → NOT_REGISTERED', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('check-in when not registered → 404 NOT_REGISTERED', async () => {
    const token = await loginAs();
    const wsId = await getOngoingWorkshopId();
    // student1 is not registered for this workshop (only pre-seeded students may be)
    const res = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('NOT_REGISTERED');
  });
});

describe('T-ATT-03 UC-SP-04 Alt → ALREADY_RECORDED', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('second check-in → 409 ALREADY_RECORDED', async () => {
    const token = await loginAs();
    const wsId = await getOngoingWorkshopId();
    await ensureRegistered('245160407141001', wsId);
    const first = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(first.status).toBe(201);
    const second = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(second.status).toBe(409);
    expect(second.body.message).toBe('ALREADY_RECORDED');
  });
});

describe('T-ATT-04 UC-SP-04 Alt → SESSION_NOT_ONGOING', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('check-in on non-ongoing workshop → 409 SESSION_NOT_ONGOING', async () => {
    const token = await loginAs();
    const { rows } = await testPool.query(
      'SELECT id FROM Workshop WHERE status = \'REGISTRATION_OPEN\' LIMIT 1'
    );
    const wsId = rows[0].id;
    await ensureRegistered('245160407141001', wsId);
    const res = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: wsId });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('SESSION_NOT_ONGOING');
  });
});
