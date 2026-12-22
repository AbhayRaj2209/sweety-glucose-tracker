import { addDays } from '@sweety/shared';
import * as careService from './care.service.js';

const RECENT_DAYS = 30;

/* Patient side */

export async function listDoctors(req, res) {
  res.json({ data: await careService.listDoctors(req.user.id) });
}

export async function shareWithDoctor(req, res) {
  const doctor = await careService.shareWithDoctor(req.user.id, req.valid.body.email);
  res.status(201).json({ data: doctor });
}

export async function revokeDoctor(req, res) {
  await careService.revokeDoctor(req.user.id, req.valid.params.doctorId);
  res.status(204).end();
}

/* Doctor side */

export async function listPatients(req, res) {
  const since = addDays(req.today, -(RECENT_DAYS - 1));
  res.json({ data: await careService.listPatients(req.user.id, since) });
}

export async function getPatient(req, res) {
  res.json({ data: await careService.getPatient(req.subjectId) });
}
