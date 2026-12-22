import { Router } from 'express';
import { z } from 'zod';
import { MESSAGES, ROLES } from '@sweety/shared';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { clientToday } from '../../middleware/clientToday.js';
import { validate } from '../../middleware/validate.js';
import { idParam } from '../../lib/schemas.js';
import * as readingsController from '../readings/readings.controller.js';
import { listReadingsQuerySchema } from '../readings/readings.schemas.js';
import * as reportsController from '../reports/reports.controller.js';
import { asAssignedPatient } from './care.middleware.js';
import * as careService from './care.service.js';

const RECENT_DAYS = 30;

/* Patient side: who can see my data. Mounted at /api/care-team. */
export const careTeamRouter = Router();

careTeamRouter.use(authenticate, requireRole(ROLES.PATIENT));

careTeamRouter.get('/', async (req, res) => {
  res.json({ data: await careService.listDoctors(req.user.id) });
});

careTeamRouter.post(
  '/',
  validate({ body: z.object({ email: z.string().trim().email(MESSAGES.EMAIL_INVALID) }) }),
  async (req, res) => {
    res.status(201).json({ data: await careService.shareWithDoctor(req.user.id, req.valid.body.email) });
  },
);

careTeamRouter.delete('/:doctorId', validate({ params: idParam('doctorId') }), async (req, res) => {
  await careService.revokeDoctor(req.user.id, req.valid.params.doctorId);
  res.status(204).end();
});

/* Doctor side: read-only access to assigned patients. Mounted at /api/patients. */
export const patientsRouter = Router();

patientsRouter.use(authenticate, requireRole(ROLES.DOCTOR), clientToday);

patientsRouter.get('/', async (req, res) => {
  const since = new Date(`${req.today}T00:00:00Z`);
  since.setUTCDate(since.getUTCDate() - (RECENT_DAYS - 1));
  res.json({ data: await careService.listPatients(req.user.id, since.toISOString().slice(0, 10)) });
});

patientsRouter.get('/:patientId', asAssignedPatient, async (req, res) => {
  res.json({ data: await careService.getPatient(req.subjectId) });
});

patientsRouter.get('/:patientId/reports', asAssignedPatient, reportsController.summary);
patientsRouter.get('/:patientId/reports/trend', asAssignedPatient, reportsController.trend);
patientsRouter.get(
  '/:patientId/readings',
  asAssignedPatient,
  validate({ query: listReadingsQuerySchema }),
  readingsController.list,
);
