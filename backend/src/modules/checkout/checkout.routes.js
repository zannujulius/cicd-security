import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import * as controller from './checkout.controller.js';

const router = Router();

router.use(requireAuth);
router.post('/', controller.checkout);
router.get('/orders', controller.listOrders);
router.get('/orders/:id', controller.getOrder);

export default router;
