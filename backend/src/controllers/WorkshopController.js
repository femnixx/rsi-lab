import { Workshop } from '../models/Workshop.js';
import { Registration } from '../models/Registration.js';
import { AppError } from '../errors.js';

// PC-SP-11 │ UC-SP-02 │ §13.1 #4
export class WorkshopController {
  constructor(p) {
    this.workshop = new Workshop(p);
    this.registration = new Registration(p);
  }

  async listWorkshops(filter) {
    return this.workshop.list(filter);
  }

  async getWorkshop(id) {
    return this.workshop.getWorkshop(id);
  }

  // PC-SP-17 │ UC-SP-14 │ §13.1 #16
  async createWorkshop(data) {
    const { title, startTime, endTime, location, description, status } = data;
    if (endTime <= startTime) {
      throw new AppError('VALIDATION_ERROR');
    }
    return this.workshop.create({ title, description, startTime, endTime, location, status });
  }

  // PC-SP-18 │ UC-SP-14 │ §13.1 #17
  async updateWorkshop(id, data) {
    return this.workshop.update(id, data);
  }

  // PC-SP-19 │ UC-SP-14 │ §13.1 #18, §17.8
  async changeStatus(id, nextStatus) {
    const ALLOWED = {
      REGISTRATION_OPEN:   ['REGISTRATION_CLOSED', 'ONGOING'],
      REGISTRATION_CLOSED: ['REGISTRATION_OPEN', 'ONGOING'],
      ONGOING:             ['ENDED'],
      ENDED:               [],
    };
    const w = await this.workshop.getWorkshop(id);
    if (w === null) throw new AppError('WORKSHOP_NOT_FOUND');
    if (!ALLOWED[w.status].includes(nextStatus)) {
      throw new AppError('INVALID_TRANSITION');
    }
    return this.workshop.setStatus(id, nextStatus);
  }

  // PC-SP-20 │ UC-SP-14 │ §13.1 #19
  async getRoster(workshopId) {
    return this.registration.getRoster(workshopId);
  }
}
