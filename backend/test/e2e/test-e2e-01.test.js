import { describe, it, expect } from 'vitest';
import request from 'supertest';

const appUrl = 'http://localhost:4000';

// Dev accounts from seed data
const ADMIN_EMAIL = 'admin1@bcc.example';
const ADMIN_PASSWORD = 'Password123!';
const STUDENT_EMAIL = 'student1@student.example';
const STUDENT_PASSWORD = 'Password123!';
const STUDENT_NIM = '245160407141001';

let adminToken: string | null = null;
let studentToken: string | null = null;
let workshopId: number | null = null;
let regId: number | null = null;
let attendanceId: number | null = null;

describe('T-E2E-01: End-to-end happy path', () => {
  beforeAll(async () => {
    // 1. Activate student account
    const studentRes = await request(appUrl)
      .post('/api/auth/activate')
      .send({ email: STUDENT_EMAIL, password: STUDENT_PASSWORD });
    expect(studentRes.status).toBe(201);
    expect(studentRes.body.token).toBeDefined();

    // 2. Activate admin account
    const adminRes = await request(appUrl)
      .post('/api/auth/activate')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    expect(adminRes.status).toBe(201);
    expect(adminRes.body.token).toBeDefined();

    // 3. Login as student
    const sLogin = await request(appUrl)
      .post('/api/auth/login')
      .send({ email: STUDENT_EMAIL, password: STUDENT_PASSWORD });
    expect(sLogin.status).toBe(200);
    studentToken = sLogin.body.token;

    // 4. Login as admin
    const aLogin = await request(appUrl)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    expect(aLogin.status).toBe(200);
    adminToken = aLogin.body.token;

    // 5. Get an open workshop
    const wsRes = await request(appUrl)
      .get('/api/workshops?status=REGISTRATION_OPEN')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(wsRes.status).toBe(200);
    expect(wsRes.body.length).toBeGreaterThan(0);
    workshopId = wsRes.body[0].id;

    // 6. Student pre-fills
    const prefill = await request(appUrl)
      .get(`/api/registrations/prefill?workshopId=${workshopId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(prefill.status).toBe(200);
    expect(prefill.body.profile.nim).toBe(STUDENT_NIM);

    // 7. Student registers
    const regRes = await request(appUrl)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ workshopId });
    expect(regRes.status).toBe(201);
    expect(regRes.body.registrationId).toBeDefined();
    regId = regRes.body.registrationId;

    // 8. Admin changes workshop status to ONGOING
    const ongoingRes = await request(appUrl)
      .patch(`/api/admin/workshops/${workshopId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ONGOING' });
    expect(ongoingRes.status).toBe(200);
    expect(ongoingRes.body.status).toBe('ONGOING');

    // 9. Student checks in
    const checkInRes = await request(appUrl)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ workshopId });
    expect(checkInRes.status).toBe(201);
    expect(checkInRes.body.status).toBe('PRESENT');
    expect(checkInRes.body.attendanceId).toBeDefined();
    attendanceId = checkInRes.body.attendanceId;

    // 10. Admin ends the workshop
    const endedRes = await request(appUrl)
      .patch(`/api/admin/workshops/${workshopId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ENDED' });
    expect(endedRes.status).toBe(200);
    expect(endedRes.body.status).toBe('ENDED');

    // 11. Admin finalizes attendance
    const finalizeRes = await request(appUrl)
      .post(`/api/verification/${workshopId}/finalize`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ workshopId });
    expect(finalizeRes.status).toBe(200);
    expect(finalizeRes.body.message).toBe('Attendance list finalized');

    // 12. Student's history shows ATTENDED
    const historyRes = await request(appUrl)
      .get('/api/registrations/me')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(historyRes.status).toBe(200);
    const regHistory = historyRes.body.find((r: any) => r.workshopId === workshopId);
    expect(regHistory.status).toBe('ATTENDED');

    // 13. Student's participation shows PRESENT + verified
    const partRes = await request(appUrl)
      .get('/api/participation/me')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(partRes.status).toBe(200);
    const part = partRes.body.find((p: any) => p.workshopId === workshopId);
    expect(part.status).toBe('PRESENT');
    expect(part.isVerified).toBe(true);
  });

  it('T-E2E-01 full flow completes successfully', () => {
    expect(studentToken).toBeDefined();
    expect(adminToken).toBeDefined();
    expect(workshopId).toBeDefined();
    expect(regId).toBeDefined();
    expect(attendanceId).toBeDefined();
  });
});
