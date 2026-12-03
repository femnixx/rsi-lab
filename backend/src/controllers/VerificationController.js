import { Workshop } from '../models/Workshop.js';
import { Attendance } from '../models/Attendance.js';
import { Registration } from '../models/Registration.js';
import { Admin } from '../models/Admin.js';
import { AppError } from '../errors.js';

// PC-SP-04/05/06/07 │ UC-SP-07/08/09/13 │ SD-SP-03 │ ADM-FR-01/02/03
export class VerificationController {
  constructor(p) {
    this.pool = p;
    this.workshop = new Workshop(p);
    this.attendance = new Attendance(p);
    this.registration = new Registration(p);
    this.admin = new Admin(p);
    this.matchedList = [];
    this.unmatchedList = [];
  }

  // PC-SP-04 │ UC-SP-07 │ SD-SP-03 msg 4-6
  async requestPresentList(workshopId) {
    const workshop = await this.workshop.getWorkshop(workshopId);
    if (workshop === null) throw new AppError('WORKSHOP_NOT_FOUND');
    const presentRecords = await this.attendance.getPresentRecords(workshopId);
    const roster = await this.registration.getRoster(workshopId);
    this.verifyAgainstRoster(presentRecords, roster, workshop); // [FIX B-05] pass workshop
    return { matchedList: this.matchedList, unmatchedList: this.unmatchedList };
  }

  // PC-SP-05 │ UC-SP-08 │ SD-SP-03 msg 5 │ ADM-FR-02 │ NFR-07
  verifyAgainstRoster(presentRecords, roster, workshop) { // [FIX B-05] workshop param added
    const graceMs = Number(process.env.CHECKIN_GRACE_MINUTES ?? 15) * 60_000;
    const from = new Date(workshop.startTime).getTime() - graceMs;
    const to = new Date(workshop.endTime).getTime() + graceMs;
    const rosterIds = new Set(roster.map((r) => r.id));
    const matched = [];
    const unmatched = [];
    for (const rec of presentRecords) {
      const t = new Date(rec.checkedInAt).getTime();
      if (rosterIds.has(rec.registrationId) && t >= from && t <= to) {
        matched.push(rec);
      } else {
        unmatched.push(rec);
      }
    }
    this.matchedList = matched; // [FIX B-05] assign both lists
    this.unmatchedList = unmatched; // [FIX B-05] assign both lists
  }

  // PC-SP-06 │ UC-SP-09 │ SD-SP-03 msg 6-10 │ ADM-FR-02
  async updateEntry(nim, workshopId, action) {
    if (!['CORRECT', 'REMOVE'].includes(action)) {
      throw new AppError('VALIDATION_ERROR');
    }
    const registrationId = await this.registration.matchRoster(nim, workshopId);
    if (registrationId === null) return { errorType: 'NOT_REGISTERED' };
    const { rows } = await this.pool.query(
      'SELECT id FROM Attendance WHERE registrationId = $1 AND isVerified = FALSE LIMIT 1',
      [registrationId]
    );
    if (rows.length === 0) return { errorType: 'ENTRY_NOT_FOUND' };
    const attendanceId = rows[0].id;
    await this.attendance.updateRecord(attendanceId, action);
    return { status: 'ok', action, attendanceId };
  }

  // PC-SP-07 │ UC-SP-09, 13 │ SD-SP-03 msg 11-15 │ ADM-FR-03 │ NFR-11
  async finalizeAttendance(workshopId, adminId) {
    const workshop = await this.workshop.getWorkshop(workshopId);
    if (workshop === null) throw new AppError('WORKSHOP_NOT_FOUND');
    if (workshop.status !== 'ENDED') throw new AppError('WORKSHOP_NOT_ENDED');
    if (await this.attendance.isFinalized(workshopId)) throw new AppError('ALREADY_FINALIZED');

    await this.requestPresentList(workshopId);
    if (this.unmatchedList.length > 0) throw new AppError('UNMATCHED_REMAIN');
    const admin = await this.admin.getAdmin(adminId);
    if (admin === null) throw new AppError('FORBIDDEN');

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const count = await new Attendance(client).finalizeRecords(workshopId, admin.id, true);
      const reg = new Registration(client);
      await reg.updateParticipationHistory(this.matchedList.map((r) => r.registrationId), 'ATTENDED');
      await reg.markAbsentForUnattended(workshopId); // [D-03]
      await client.query('COMMIT');
      return { message: 'Attendance list finalized', count };
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }
}
