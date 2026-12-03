import { Workshop } from '../models/Workshop.js';
import { Registration } from '../models/Registration.js';
import { Attendance } from '../models/Attendance.js';
import { defaultClock } from '../services/Clock.js';

// PC-SP-03 │ UC-SP-04 │ SD-SP-02 │ STD-FR-04 │ SR-04/05 │ NFR-10
export class AttendanceController {
  constructor(p, clock = defaultClock) {
    this.pool = p;
    this.clock = clock;
    this.workshop = new Workshop(p);
    this.registration = new Registration(p);
    this.attendance = new Attendance(p);
  }

  async recordAttendance(nim, workshopId) {
    if (!(await this.workshop.checkSessionOngoing(workshopId)))
      return { errorType: 'SESSION_NOT_ONGOING' };

    const registrationId = await this.registration.matchRoster(nim, workshopId);
    if (registrationId === null) return { errorType: 'NOT_REGISTERED' };

    if (await this.attendance.checkExisting(registrationId))
      return { errorType: 'ALREADY_RECORDED' };

    try {
      const attendanceId = await this.attendance.saveAttendance(
        registrationId, this.clock.now(), 'PRESENT', false);
      return { status: 'PRESENT', attendanceId };
    } catch (e) {
      if (e.code === '23505') return { errorType: 'ALREADY_RECORDED' };
      throw e;
    }
  }

  // PC-SP-14 │ UC-SP-06 │ SD-SP-05 │ STD-FR-07
  async getMyParticipation(nim) {
    return this.attendance.getParticipationByNim(nim);
  }
}
