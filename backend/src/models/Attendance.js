import { pool } from '../db.js';

// PC-SP-03/14 │ UC-SP-04/06 │ §15.2 DDL
export class Attendance {
  constructor(p = pool) {
    this.pool = p;
  }

  async checkExisting(registrationId) {
    const { rows } = await this.pool.query(
      'SELECT id FROM Attendance WHERE registrationId = $1 LIMIT 1',
      [registrationId]
    );
    return rows[0] !== undefined;
  }

  async saveAttendance(registrationId, checkedInAt, status, isVerified) {
    const { rows } = await this.pool.query(
      'INSERT INTO Attendance (registrationId, checkedInAt, status, isVerified) VALUES ($1, $2, $3, $4) RETURNING id, checkedInAt AS "checkedInAt", status, isVerified',
      [registrationId, checkedInAt, status, isVerified]
    );
    return rows[0].id;
  }

  async getPresentRecords(workshopId) {
    const { rows } = await this.pool.query(
      `SELECT a.id, a.registrationId AS "registrationId", a.checkedInAt AS "checkedInAt",
              a.status, a.isVerified, a.verifiedBy AS "verifiedBy", a.verifiedAt AS "verifiedAt",
              r.studentNim AS "studentNim", s.fullName AS "fullName"
       FROM Attendance a
       JOIN Registration r ON r.id = a.registrationId
       JOIN Student s ON s.nim = r.studentNim
       WHERE r.workshopId = $1 AND a.status = 'PRESENT'
       ORDER BY a.checkedInAt ASC`,
      [workshopId]
    );
    return rows;
  }

  async updateRecord(attendanceId, action) {
    if (action === 'CORRECT') {
      // CORRECT keeps PRESENT but re-establishes the timestamp
      await this.pool.query(
        'UPDATE Attendance SET checkedInAt = NOW(), isVerified = FALSE, verifiedBy = NULL, verifiedAt = NULL WHERE id = $1 AND isVerified = FALSE',
        [attendanceId]
      );
    } else if (action === 'REMOVE') {
      await this.pool.query(
        'DELETE FROM Attendance WHERE id = $1 AND isVerified = FALSE',
        [attendanceId]
      );
    }
  }

  async finalizeRecords(workshopId, adminId, isVerified) {
    const { rows } = await this.pool.query(
      `UPDATE Attendance SET isVerified = $3, verifiedBy = $2, verifiedAt = NOW()
       FROM Registration r
       WHERE Attendance.registrationId = r.id
         AND r.workshopId = $1
         AND Attendance.status = 'PRESENT'
       RETURNING Attendance.id`,
      [workshopId, adminId, isVerified]
    );
    return rows.length;
  }

  async getParticipationByNim(nim) {
    const { rows } = await this.pool.query(
      `SELECT a.id, a.checkedInAt AS "checkedInAt", a.status, a.isVerified,
              r.workshopId AS "workshopId", w.title, w.startTime AS "startTime", w.endTime AS "endTime", w.location, w.status AS "workshopStatus"
       FROM Attendance a
       JOIN Registration r ON r.id = a.registrationId
       JOIN Workshop w ON w.id = r.workshopId
       WHERE r.studentNim = $1
       ORDER BY a.checkedInAt DESC`,
      [nim]
    );
    return rows;
  }

  async isFinalized(workshopId) {
    const { rows } = await this.pool.query(
      `SELECT 1 FROM Attendance a
       JOIN Registration r ON r.id = a.registrationId
       WHERE r.workshopId = $1 AND a.isVerified = TRUE
       LIMIT 1`,
      [workshopId]
    );
    return rows.length > 0;
  }
}
