import { Workshop } from '../models/Workshop.js';
import { Student } from '../models/Student.js';
import { Registration } from '../models/Registration.js';

// PC-SP-01 │ UC-SP-02 │ SD-SP-01 msg 4-6 │ STD-FR-02
export class RegistrationController {
  constructor(p) {
    this.pool = p;
    this.workshop = new Workshop(p);
    this.student = new Student(p);
    this.registration = new Registration(p);
  }

  async requestPrefill(nim, workshopId) {
    const workshop = await this.workshop.getWorkshop(workshopId);
    if (workshop === null) return null;
    if (!await this.workshop.isRegistrationOpen(workshopId))
      return { status: 'failed', errorType: 'REGISTRATION_CLOSED' };
    const student = await this.student.findByNIM(nim);
    const history = await this.registration.getHistory(nim);
    return { profile: student, history };
  }

  // PC-SP-02 │ UC-SP-02 │ SD-SP-01 msg 8-13 │ STD-FR-02/03 │ SR-01..03 │ NFR-06
  async processRegistration(nim, workshopId, registrationDetails) {
    const workshop = await this.workshop.getWorkshop(workshopId);
    if (workshop === null) return { status: 'failed', errorType: 'WORKSHOP_NOT_FOUND' };
    if (!await this.workshop.isRegistrationOpen(workshopId))
      return { status: 'failed', errorType: 'REGISTRATION_CLOSED' };

    if (!(await this.student.validateNIM(nim)))
      return { status: 'failed', errorType: 'INVALID_NIM' };

    if (await this.registration.checkDuplicate(nim, workshopId))
      return { status: 'failed', errorType: 'DUPLICATE' };

    try {
      const registrationId = await this.registration.saveRegistration(
        nim, workshopId, registrationDetails, new Date(), 'REGISTERED');
      return { status: 'success', registrationId };
    } catch (e) {
      if (e.code === '23505') return { status: 'failed', errorType: 'DUPLICATE' };
      throw e;
    }
  }

  // PC-SP-13 │ UC-SP-03 │ SD-SP-05 │ STD-FR-06
  async getMyHistory(nim) {
    return this.registration.getHistory(nim);
  }
}
