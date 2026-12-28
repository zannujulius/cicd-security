import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import { HttpError } from './error.js';

export function requireAuth(req, res, next) {
  const token = req.cookies?.[config.cookieName];
  if (!token) throw new HttpError(401, 'Not authenticated');
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: Number(payload.sub), email: payload.email };
    next();
  } catch {
    throw new HttpError(401, 'Invalid or expired session');
  }
}
