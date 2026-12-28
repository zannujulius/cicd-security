import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../../middleware/auth.js';
import * as controller from './auth.controller.js';

const router = Router();

// Brute-force protection on credential endpoints (disabled in tests)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  skip: () => process.env.NODE_ENV === 'test',
  message: { error: 'Too many attempts, try again later' },
});

router.post('/register', limiter, controller.register);
router.post('/login', limiter, controller.login);
router.post('/logout', controller.logout);
router.get('/me', requireAuth, controller.me);

export default router;
