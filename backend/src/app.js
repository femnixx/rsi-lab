import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import 'express-async-errors';
import { errorHandler } from './middleware/errorHandler.js';
import { requestId, maskedLogger } from './middleware/requestId.js';
import { authRateLimit, attendanceRateLimit } from './middleware/rateLimit.js';
import authRoutes from './routes/auth.js';
import workshopsRoutes from './routes/workshops.js';
import registrationsRoutes from './routes/registrations.js';
import attendanceRoutes from './routes/attendance.js';
import verificationRoutes from './routes/verification.js';
import materialsRoutes from './routes/materials.js';
import adminRoutes from './routes/admin.js';

const app = express();

// P9.3 │ NFR-18 — Request ID + masked logging
app.use(requestId);
app.use(maskedLogger);

// P9.2 │ NFR-08 — Helmet security headers
app.use(helmet());
app.use(helmet.hsts({ maxAge: 31536000, includeSubDomains: true, preload: true }));

// P9.2 │ NFR-08 — Strict CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: false,
  maxAge: 86400,
}));

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// P9.1 │ NFR-17 — Rate limiting on auth endpoints
app.use('/api/auth/login', authRateLimit);
app.use('/api/auth/activate', authRateLimit);
app.use('/api/auth', authRoutes);
app.use('/api/workshops', workshopsRoutes);
app.use('/api/registrations', registrationsRoutes);

// P9.1 │ NFR-17 — Rate limiting on attendance check-in
app.use('/api/attendance', attendanceRateLimit);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api', materialsRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

export default app;
