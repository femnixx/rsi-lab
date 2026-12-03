import { pool } from '../db.js';
import { AppError } from '../errors.js';

// Maps the signed-in user to a Student row (by e-mail) and exposes req.nim. SR-10.
// PC-SP-01/02 │ UC-SP-02 │ SD-SP-01 │ SR-10
export async function resolveStudent(req, res, next) {
  const { rows } = await pool.query(
    'SELECT nim FROM Student WHERE LOWER(email) = LOWER($1)',
    [req.user.email]
  );
  if (rows.length === 0) throw new AppError('FORBIDDEN');
  req.nim = rows[0].nim;
  next();
}

// Same idea for admins (as resolveAdmin in SC11).
// PC-SP-04/05/07 │ UC-SP-07/08/09 │ SD-SP-03
export async function resolveAdmin(req, res, next) {
  const { rows } = await pool.query(
    'SELECT id FROM Admin WHERE LOWER(email) = LOWER($1)',
    [req.user.email]
  );
  if (rows.length === 0) throw new AppError('FORBIDDEN');
  req.adminId = rows[0].id;
  next();
}
