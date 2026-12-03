import express from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { AuthController } from '../controllers/AuthController.js';
import { AppError } from '../errors.js';

const router = express.Router();
const auth = new AuthController(pool);

// PC-SP-08 │ UC-SP-01 │ SD-SP-04 │ AUTH-FR-01
router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('VALIDATION_ERROR');
  }
  const out = await auth.login(email, password);
  if (out.errorType) throw new AppError(out.errorType);
  res.status(200).json({ token: out.token, user: out.user });
});

// PC-SP-09 │ UC-SP-01 │ AUTH-FR-02
router.post('/activate', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('VALIDATION_ERROR');
  }
  const out = await auth.activate(email, password);
  if (out.errorType) throw new AppError(out.errorType);
  res.status(201).json({ token: out.token, user: out.user });
});

// PC-SP-10 │ UC-SP-01 │ AUTH-FR-01
router.get('/me', requireAuth, async (req, res) => {
  const out = await auth.me(req.user.id);
  if (out.errorType) throw new AppError(out.errorType);
  res.json({ user: out.user });
});

export default router;
