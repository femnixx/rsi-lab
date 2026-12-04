import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { testPool, resetTables, seedReferenceData } from '../helpers/db.js';

const ADMIN_EMAIL = 'admin1@bcc.example';
const STUDENT_EMAIL = 'student1@student.example';
const PASSWORD = 'Password123!';

async function loginAs(email = ADMIN_EMAIL, password = PASSWORD) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  expect(res.status).toBe(200);
  return res.body.token;
}

async function getAnyWorkshopId() {
  const { rows } = await testPool.query('SELECT id FROM Workshop LIMIT 1');
  expect(rows.length).toBeGreaterThan(0);
  return rows[0].id;
}

describe('T-WS-01 UC-SP-14: Workshop status transitions', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('valid transition REGISTRATION_OPEN → ONGOING', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    await testPool.query('UPDATE Workshop SET status = \'REGISTRATION_OPEN\' WHERE id = $1', [wsId]);
    const res = await request(app)
      .patch(`/api/admin/workshops/${wsId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'ONGOING' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ONGOING');
  });

  it('valid transition ONGOING → ENDED', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    await testPool.query('UPDATE Workshop SET status = \'ONGOING\' WHERE id = $1', [wsId]);
    const res = await request(app)
      .patch(`/api/admin/workshops/${wsId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'ENDED' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ENDED');
  });

  it('invalid transition REGISTRATION_OPEN → ENDED', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    await testPool.query('UPDATE Workshop SET status = \'REGISTRATION_OPEN\' WHERE id = $1', [wsId]);
    const res = await request(app)
      .patch(`/api/admin/workshops/${wsId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'ENDED' });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('INVALID_TRANSITION');
  });

  it('invalid transition ENDED → REGISTRATION_OPEN', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    await testPool.query('UPDATE Workshop SET status = \'ENDED\' WHERE id = $1', [wsId]);
    const res = await request(app)
      .patch(`/api/admin/workshops/${wsId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'REGISTRATION_OPEN' });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('INVALID_TRANSITION');
  });

  it('student token → 403 FORBIDDEN on admin endpoints', async () => {
    const studentToken = await loginAs(STUDENT_EMAIL);
    const wsId = await getAnyWorkshopId();
    const res = await request(app)
      .patch(`/api/admin/workshops/${wsId}/status`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'ONGOING' });
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('FORBIDDEN');
  });
});

describe('T-WS-02 UC-SP-14: Workshop CRUD', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('create workshop → 201', async () => {
    const token = await loginAs();
    const res = await request(app)
      .post('/api/admin/workshops')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'New Workshop',
        description: 'Test workshop',
        startTime: '2026-12-20T01:00:00Z',
        endTime: '2026-12-20T09:00:00Z',
        location: 'Lab E',
        status: 'REGISTRATION_OPEN',
      });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('New Workshop');
  });

  it('create workshop endTime <= startTime → 400 VALIDATION_ERROR', async () => {
    const token = await loginAs();
    const res = await request(app)
      .post('/api/admin/workshops')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Bad Workshop',
        startTime: '2026-12-20T09:00:00Z',
        endTime: '2026-12-20T01:00:00Z',
        location: 'Lab E',
      });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('VALIDATION_ERROR');
  });

  it('update workshop → 200', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    const res = await request(app)
      .patch(`/api/admin/workshops/${wsId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Title' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated Title');
  });

  it('update nonexistent workshop → 404 WORKSHOP_NOT_FOUND', async () => {
    const token = await loginAs();
    const res = await request(app)
      .patch('/api/admin/workshops/99999')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Nope' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('WORKSHOP_NOT_FOUND');
  });

  it('get roster → 200 with participant list', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    await testPool.query(
      'INSERT INTO Registration (studentNim, workshopId, status) VALUES (\'245160407141001\', $1, \'REGISTERED\')',
      [wsId]
    );
    const res = await request(app)
      .get(`/api/admin/workshops/${wsId}/roster`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});

describe('T-WS-03 UC-SP-15: Material upload/delete', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('upload material → 201', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    const res = await request(app)
      .post(`/api/admin/workshops/${wsId}/materials`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('test content'), 'test.pdf');
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
  });

  it('upload oversized file → 400 VALIDATION_ERROR', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    // Multer rejects oversized files with LIMIT_FILE_SIZE code
    const res = await request(app)
      .post(`/api/admin/workshops/${wsId}/materials`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.alloc(21 * 1024 * 1024), 'big.pdf');
    expect(res.status).toBe(400);
    expect(['VALIDATION_ERROR', 'LIMIT_FILE_SIZE']).toContain(res.body.message);
  });

  it('delete material → 204', async () => {
    const token = await loginAs();
    const wsId = await getAnyWorkshopId();
    const { rows } = await testPool.query(
      'INSERT INTO WorkshopMaterial (workshopId, title, fileName, filePath, fileType, uploadedBy) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [wsId, 'Test', 'test.pdf', '/tmp/kilo/test.pdf', 'application/pdf', null]
    );
    const matId = rows[0].id;
    const res = await request(app)
      .delete(`/api/admin/materials/${matId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it('delete nonexistent material → 404 MATERIAL_NOT_FOUND', async () => {
    const token = await loginAs();
    const res = await request(app)
      .delete('/api/admin/materials/99999')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('MATERIAL_NOT_FOUND');
  });
});
