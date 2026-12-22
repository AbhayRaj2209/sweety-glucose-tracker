import { Router } from 'express';
import { ROLES } from '@sweety/shared';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { clientToday } from '../../middleware/clientToday.js';
import { asSelf } from '../care/care.middleware.js';
import * as controller from './reports.controller.js';

const router = Router();

router.use(authenticate, requireRole(ROLES.PATIENT), clientToday, asSelf);

router.get('/', controller.summary);
router.get('/trend', controller.trend);

export default router;
