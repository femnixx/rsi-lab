import express from 'express';
import 'express-async-errors';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);

app.use(errorHandler);

export default app;
