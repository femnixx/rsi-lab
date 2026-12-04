import express from 'express';
import 'express-async-errors';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import workshopsRoutes from './routes/workshops.js';
import registrationsRoutes from './routes/registrations.js';
import attendanceRoutes from './routes/attendance.js';
import verificationRoutes from './routes/verification.js';
import materialsRoutes from './routes/materials.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/workshops', workshopsRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api', materialsRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

export default app;
