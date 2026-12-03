import { AppError } from '../errors.js';

export function errorHandler(err, req, res, _next) {
  void _next;
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.code });
  }
  console.error({ msg: err.message, path: req.path });
  res.status(500).json({ message: 'INTERNAL_ERROR' });
}
