import { pool } from '../db.js';

// PC-SP-02/13 │ UC-SP-02/03/10 │ §15.2 DDL
export class Registration {
  constructor(p = pool) {
    this.pool = p;
  }

  async getHistory(nim) {
    const { rows } = await this.pool.query(
      `SELECT r.id, r.studentNim AS "studentNim", r.workshopId AS "workshopId",
              r.registrationDetails AS "registrationDetails", r.registeredAt AS "registeredAt",
              r.status, w.title, w.startTime AS "startTime", w.endTime AS "endTime", w.location
       FROM Registration r
       JOIN Workshop w ON w.id = r.workshopId
       WHERE r.studentNim = $1
       ORDER BY r.registeredAt DESC`,
      [nim]
    );
    return rows;
  }

  async checkDuplicate(nim, workshopId) {
    const { rows } = await this.pool.query(
      'SELECT 1 FROM Registration WHERE studentNim = $1 AND workshopId = $2 LIMIT 1',
      [nim, workshopId]
    );
    return rows.length > 0;
  }

  async saveRegistration(nim, workshopId, details, registeredAt, status) {
    const { rows } = await this.pool.query(
      'INSERT INTO Registration (studentNim, workshopId, registrationDetails, registeredAt, status) VALUES ($1, $2, $3, $4, $5) RETURNING id, studentNim AS "studentNim", workshopId AS "workshopId", registrationDetails AS "registrationDetails", registeredAt AS "registeredAt", status',
      [nim, workshopId, details, registeredAt, status]
    );
    return rows[0].id;
  }

  async matchRoster(nim, workshopId) {
    const { rows } = await this.pool.query(
      'SELECT id FROM Registration WHERE studentNim = $1 AND workshopId = $2 LIMIT 1',
      [nim, workshopId]
    );
    return rows[0] ? rows[0].id : null;
  }

  async getRoster(workshopId) {
    const { rows } = await this.pool.query(
      `SELECT r.id, r.studentNim AS "studentNim", r.registrationDetails AS "registrationDetails",
              r.registeredAt AS "registeredAt", r.status,
              s.fullName AS "fullName", s.email, s.studyProgram AS "studyProgram"
       FROM Registration r
       JOIN Student s ON s.nim = r.studentNim
       WHERE r.workshopId = $1
       ORDER BY s.fullName ASC`,
      [workshopId]
    );
    return rows;
  }

  async updateParticipationHistory(registrationIds, status) {
    if (!registrationIds || registrationIds.length === 0) return 0;
    const values = registrationIds.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(', ');
    const params = registrationIds.flatMap(id => [id, status]);
    await this.pool.query(
      `UPDATE Registration SET status = v.status FROM (VALUES ${values}) AS v(id, status) WHERE Registration.id = v.id::int`,
      params
    );
    return registrationIds.length;
  }

  async markAbsentForUnattended(workshopId) {
    const { rowCount } = await this.pool.query(
      `UPDATE Registration r
       SET status = 'ABSENT'
       WHERE r.workshopId = $1
         AND r.status = 'REGISTERED'
         AND NOT EXISTS (
           SELECT 1 FROM Attendance a WHERE a.registrationId = r.id AND a.isVerified = TRUE
         )`,
      [workshopId]
    );
    return rowCount;
  }
}
