import { pool } from '../db.js';

export class Admin {
  constructor(p = pool) {
    this.pool = p;
  }

  async getAdmin(adminId) {
    const { rows } = await this.pool.query(
      'SELECT id, fullName, email FROM Admin WHERE id = $1',
      [adminId]
    );
    return rows[0] ?? null;
  }

  async findByEmail(email) {
    const { rows } = await this.pool.query(
      'SELECT id, fullName, email FROM Admin WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    return rows[0] ?? null;
  }
}
