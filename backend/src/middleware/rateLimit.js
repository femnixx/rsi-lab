import rateLimit from 'express-rate-limit';

// PC-SP-08/10 │ AUTH-FR-01 │ NFR-17 │ P9.1
// Rate limits for auth endpoints to resist brute force
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// P9.1 │ NFR-17
// Rate limits for attendance check-in
export const attendanceRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many check-in attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
