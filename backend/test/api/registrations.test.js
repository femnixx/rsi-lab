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

async function getOpenWorkshopId() {
  const { rows } = await testPool.query('SELECT id FROM Workshop WHERE status = \'REGISTRATION_OPEN\' LIMIT 1');
  expect(rows.length).toBeGreaterThan(0);
  return rows[0].id;
}

async function getClosedWorkshopId() {
  const { rows } = await testPool.query('SELECT id FROM Workshop WHERE status = \'REGISTRATION_CLOSED\' LIMIT 1');
  expect(rows.length).toBeGreaterThan(0);
  return rows[0].id;
}

describe('T-REG-01 UC-SP-02 main flow: pre-fill + register → 201', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('prefill returns profile and history', async () => {
    const token = await loginAs();
    const openWsId = await getOpenWorkshopId();
    const res = await request(app)
      .get(`/api/registrations/prefill?workshopId=${openWsId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.profile).toBeDefined();
    expect(res.body.profile.nim).toBe('245160407141001');
    expect(Array.isArray(res.body.history)).toBe(true);
  });

  it('register returns 201 with registrationId', async () => {
    const token = await loginAs();
    const openWsId = await getOpenWorkshopId();
    const res = await request(app)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: openWsId });
    expect(res.status).toBe(201);
    expect(res.body.registrationId).toBeDefined();
  });

  it('history shows the registered workshop', async () => {
    const token = await loginAs();
    const openWsId = await getOpenWorkshopId();
    await request(app)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: openWsId });
    const res = await request(app)
      .get('/api/registrations/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].workshopId).toBe(openWsId);
    expect(res.body[0].status).toBe('REGISTERED');
  });
});

describe('T-REG-02 UC-SP-02 Alt 1: invalid NIM → INVALID_NIM (unit)', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('controller returns INVALID_NIM for non-digit NIM', async () => {
    const { RegistrationController } = await import('../../src/controllers/RegistrationController.js');
    const ctrl = new RegistrationController(testPool);
    const openWsId = await getOpenWorkshopId();
    const out = await ctrl.processRegistration('ABC123', openWsId, null);
    expect(out.status).toBe('failed');
    expect(out.errorType).toBe('INVALID_NIM');
  });
});

describe('T-REG-03 UC-SP-02 Alt 2: duplicate → DUPLICATE', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('second registration for same workshop → 409 DUPLICATE', async () => {
    const token = await loginAs();
    const openWsId = await getOpenWorkshopId();
    const first = await request(app)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: openWsId });
    expect(first.status).toBe(201);
    const second = await request(app)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: openWsId });
    expect(second.status).toBe(409);
    expect(second.body.message).toBe('DUPLICATE');
  });
});

describe('T-REG-04 SR-08 race: concurrent duplicate → one row', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('two concurrent submits yield exactly one registration', async () => {
    const token = await loginAs();
    const openWsId = await getOpenWorkshopId();
    const results = await Promise.all([
      request(app).post('/api/registrations').set('Authorization', `Bearer ${token}`).send({ workshopId: openWsId }),
      request(app).post('/api/registrations').set('Authorization', `Bearer ${token}`).send({ workshopId: openWsId }),
    ]);
    const successes = results.filter(r => r.status === 201);
    expect(successes).toHaveLength(1);
    // Verify only one row in DB
    const nim = '245160407141001';
    const { rows } = await testPool.query(
      'SELECT count(*) AS c FROM Registration WHERE studentNim = $1 AND workshopId = $2',
      [nim, openWsId]
    );
    expect(Number(rows[0].c)).toBe(1);
  });
});

describe('T-REG-05 UC-SP-02 Alt 3: closed registration → REGISTRATION_CLOSED', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('registering on closed workshop → 409 REGISTRATION_CLOSED', async () => {
    const token = await loginAs();
    const closedWsId = await getClosedWorkshopId();
    const res = await request(app)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ workshopId: closedWsId });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('REGISTRATION_CLOSED');
  });

  it('prefill on closed workshop → 409 REGISTRATION_CLOSED', async () => {
    const token = await loginAs();
    const closedWsId = await getClosedWorkshopId();
    const res = await request(app)
      .get(`/api/registrations/prefill?workshopId=${closedWsId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('REGISTRATION_CLOSED');
  });
});
