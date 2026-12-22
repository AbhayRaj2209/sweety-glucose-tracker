import { Router } from 'express';
import { ROLES } from '@sweety/shared';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { clientToday } from '../../middleware/clientToday.js';
import { validate } from '../../middleware/validate.js';
import { idParam } from '../../lib/schemas.js';
import { asSelf } from '../care/care.middleware.js';
import * as controller from './readings.controller.js';
import { listReadingsQuerySchema, readingBodySchema } from './readings.schemas.js';

const router = Router();

router.use(authenticate, requireRole(ROLES.PATIENT), clientToday);

// The body schema needs the requester's "today", so it is built per request.
const validateReadingBody = (req, res, next) => validate({ body: readingBodySchema(req.today) })(req, res, next);

router.get('/', asSelf, validate({ query: listReadingsQuerySchema }), controller.list);
router.post('/', validateReadingBody, controller.create);
router.get('/:id', validate({ params: idParam() }), controller.get);
router.put('/:id', validate({ params: idParam() }), validateReadingBody, controller.update);
router.delete('/:id', validate({ params: idParam() }), controller.remove);

export default router;
