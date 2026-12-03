import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { testPool, resetTables, seedReferenceData } from '../helpers/db.js';
import path from 'path';

const STUDENT_EMAIL = 'student1@student.example';
const PASSWORD = 'Password123!';
const STUDENT_NIM = '245160407141001';

async function loginAs(email = STUDENT_EMAIL, password = PASSWORD) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  expect(res.status).toBe(200);
  return res.body.token;
}

async function uploadMaterialToWorkshop(pool, workshopId) {
  const { rows } = await pool.query(
    'INSERT INTO WorkshopMaterial (workshopId, title, fileName, filePath, fileType, uploadedBy) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
    [workshopId, 'Test Doc', 'test.pdf', '/tmp/kilo/test.pdf', 'application/pdf', null]
  );
  return rows[0].id;
}

async function createFileOnDisk(filePath) {
  const fs = await import('fs/promises');
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, 'test content');
}

async function cleanupFile(filePath) {
  try {
    const fs = await import('fs/promises');
    await fs.unlink(filePath);
  } catch {
    // ignore
  }
}

describe('T-MAT-01 UC-SP-05: material download eligibility + path traversal', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('student registered for workshop can list materials', async () => {
    const token = await loginAs();
    const { rows } = await testPool.query('SELECT id FROM Workshop WHERE status = \'REGISTRATION_OPEN\' LIMIT 1');
    const wsId = rows[0].id;
    await testPool.query(
      'INSERT INTO Registration (studentNim, workshopId, status) VALUES ($1, $2, \'REGISTERED\')',
      [STUDENT_NIM, wsId]
    );
    await uploadMaterialToWorkshop(testPool, wsId);
    await createFileOnDisk('/tmp/kilo/test.pdf');

    const res = await request(app)
      .get(`/api/workshops/${wsId}/materials`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);

    await cleanupFile('/tmp/kilo/test.pdf');
  });

  it('student NOT registered for workshop → MATERIAL_ACCESS_DENIED', async () => {
    const token = await loginAs();
    const { rows } = await testPool.query('SELECT id FROM Workshop WHERE status = \'REGISTRATION_OPEN\' LIMIT 1');
    const wsId = rows[0].id;
    // student1 NOT registered for this workshop

    const res = await request(app)
      .get(`/api/workshops/${wsId}/materials`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('MATERIAL_ACCESS_DENIED');
  });

  it('path traversal → MATERIAL_ACCESS_DENIED', async () => {
    const token = await loginAs();
    const { rows } = await testPool.query('SELECT id FROM Workshop WHERE status = \'REGISTRATION_OPEN\' LIMIT 1');
    const wsId = rows[0].id;
    await testPool.query(
      'INSERT INTO Registration (studentNim, workshopId, status) VALUES ($1, $2, \'REGISTERED\')',
      [STUDENT_NIM, wsId]
    );
    const matId = await uploadMaterialToWorkshop(testPool, wsId);
    // Override filePath to escape upload dir
    await testPool.query(
      'UPDATE WorkshopMaterial SET filePath = $1 WHERE id = $2',
      ['/etc/passwd', matId]
    );

    const res = await request(app)
      .get(`/api/materials/${matId}/download`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('MATERIAL_ACCESS_DENIED');
  });

  it('unregistered student download → MATERIAL_ACCESS_DENIED', async () => {
    const token = await loginAs();
    const { rows } = await testPool.query('SELECT id FROM Workshop WHERE status = \'REGISTRATION_OPEN\' LIMIT 1');
    const wsId = rows[0].id;
    const matId = await uploadMaterialToWorkshop(testPool, wsId);

    const res = await request(app)
      .get(`/api/materials/${matId}/download`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('MATERIAL_ACCESS_DENIED');
  });
});
