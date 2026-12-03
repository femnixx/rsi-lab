import { Workshop } from '../models/Workshop.js';

// PC-SP-11 │ UC-SP-02 │ §13.1 #4
export class WorkshopController {
  constructor(p) {
    this.workshop = new Workshop(p);
  }

  async listWorkshops(filter) {
    return this.workshop.list(filter);
  }

  async getWorkshop(id) {
    return this.workshop.getWorkshop(id);
  }
}
