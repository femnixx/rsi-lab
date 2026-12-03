import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../errors.js';

// PC-SP-08/10 │ UC-SP-01 │ SD-SP-04 │ AUTH-FR-01/03
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('UNAUTHORIZED');
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
    next();
  } catch {
    throw new AppError('UNAUTHORIZED');
  }
}
