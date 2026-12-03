import { pool } from '../db.js';

export class Student {
  constructor(p = pool) {
    this.pool = p;
  }

  async findByNIM(nim) {
    const { rows } = await this.pool.query(
      'SELECT nim, fullName, email, studyProgram FROM Student WHERE nim = $1',
      [nim]
    );
    return rows[0] ?? null;
  }

  async findByEmail(email) {
    const { rows } = await this.pool.query(
      'SELECT nim, fullName, email, studyProgram FROM Student WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    return rows[0] ?? null;
  }

  async validateNIM(nim) {
    if (!/^[0-9]+$/.test(nim ?? '')) return false;
    const student = await this.findByNIM(nim);
    return student !== null;
  }
}
