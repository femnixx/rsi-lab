import { AppError } from '../errors.js';

// PC-SP-08/10 │ UC-SP-01 │ SD-SP-04 │ AUTH-FR-03
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError('FORBIDDEN');
    }
    next();
  };
}
