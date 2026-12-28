import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import * as controller from './products.controller.js';

const router = Router();

router.get('/', controller.list);
router.get('/:id', controller.get);
router.post('/', requireAuth, controller.create);

export default router;
