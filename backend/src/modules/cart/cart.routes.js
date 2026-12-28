import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import * as controller from './cart.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/', controller.get);
router.post('/items', controller.addItem);
router.patch('/items/:productId', controller.updateItem);
router.delete('/items/:productId', controller.removeItem);

export default router;
