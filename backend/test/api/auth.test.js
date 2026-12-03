import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { testPool, resetTables, seedReferenceData } from '../helpers/db.js';

const STUDENT_EMAIL = 'student1@student.example';
const ADMIN_EMAIL = 'admin1@bcc.example';
const PASSWORD = 'Password123!';

async function loginAs(app, email, password = PASSWORD) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeDefined();
  return res.body.token;
}

describe('T-AUTH-01 Auth and role-based access', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('student login returns token and role', async () => {
    const token = await loginAs(app, STUDENT_EMAIL);
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.role).toBe('student');
    expect(me.body.user.email).toBe(STUDENT_EMAIL);
  });

  it('admin login returns token and role', async () => {
    const token = await loginAs(app, ADMIN_EMAIL);
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.role).toBe('admin');
  });

  it('no token → 401 UNAUTHORIZED', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('UNAUTHORIZED');
  });

  it('invalid token → 401 UNAUTHORIZED', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('UNAUTHORIZED');
  });

  it('wrong password → 401 INVALID_CREDENTIALS', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: STUDENT_EMAIL, password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('INVALID_CREDENTIALS');
  });

  it('activate existing student → 201', async () => {
    const res = await request(app)
      .post('/api/auth/activate')
      .send({ email: '245160407141002@student.example', password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('student');
  });

  it('activate non-existent student → 404 STUDENT_NOT_FOUND', async () => {
    const res = await request(app)
      .post('/api/auth/activate')
      .send({ email: 'nobody@example', password: PASSWORD });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('STUDENT_NOT_FOUND');
  });

  it('activate existing user → 409 ACCOUNT_EXISTS', async () => {
    const res = await request(app)
      .post('/api/auth/activate')
      .send({ email: STUDENT_EMAIL, password: PASSWORD });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('ACCOUNT_EXISTS');
  });
});

describe('T-AUTH-02 SR-10 student identity from session', () => {
  beforeEach(async () => {
    await resetTables(testPool);
    await seedReferenceData(testPool);
  });

  it('student token identifies the signed-in user, not another NIM', async () => {
    const token = await loginAs(app, STUDENT_EMAIL);
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(STUDENT_EMAIL);
    expect(me.body.user.role).toBe('student');
  });

  it('admin token identifies admin role', async () => {
    const token = await loginAs(app, ADMIN_EMAIL);
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.role).toBe('admin');
  });
});
