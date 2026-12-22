import { Router } from 'express';
import { z } from 'zod';
import { ROLES, validateEmail } from '@sweety/shared';
import { fromValidator, idParam } from '../../lib/schemas.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { clientToday } from '../../middleware/clientToday.js';
import { validate } from '../../middleware/validate.js';
import * as readingsController from '../readings/readings.controller.js';
import { listReadingsQuerySchema } from '../readings/readings.schemas.js';
import * as reportsController from '../reports/reports.controller.js';
import * as controller from './care.controller.js';
import { asAssignedPatient } from './care.middleware.js';

const shareSchema = z.object({ email: fromValidator(validateEmail).transform((v) => String(v).trim()) });

/* Patient side: who can see my data. Mounted at /api/care-team. */
export const careTeamRouter = Router();

careTeamRouter.use(authenticate, requireRole(ROLES.PATIENT));
careTeamRouter.get('/', controller.listDoctors);
careTeamRouter.post('/', validate({ body: shareSchema }), controller.shareWithDoctor);
careTeamRouter.delete('/:doctorId', validate({ params: idParam('doctorId') }), controller.revokeDoctor);

/* Doctor side: read-only access to assigned patients. Mounted at /api/patients. */
export const patientsRouter = Router();

patientsRouter.use(authenticate, requireRole(ROLES.DOCTOR), clientToday);
patientsRouter.get('/', controller.listPatients);

// Every route below first checks that this patient has shared access with the doctor.
patientsRouter.use('/:patientId', asAssignedPatient);
patientsRouter.get('/:patientId', controller.getPatient);
patientsRouter.get('/:patientId/reports', reportsController.summary);
patientsRouter.get('/:patientId/reports/trend', reportsController.trend);
patientsRouter.get('/:patientId/readings', validate({ query: listReadingsQuerySchema }), readingsController.list);
