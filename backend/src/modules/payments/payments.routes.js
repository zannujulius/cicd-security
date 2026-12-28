import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import * as controller from './payments.controller.js';

const router = Router();

router.post('/', requireAuth, controller.pay);

export default router;
