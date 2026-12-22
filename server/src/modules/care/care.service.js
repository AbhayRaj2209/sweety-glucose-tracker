import { ROLES } from '@sweety/shared';
import { badRequest, notFound } from '../../lib/errors.js';
import * as users from '../users/users.repository.js';
import * as care from './care.repository.js';

const NO_DOCTOR = 'No doctor account found with that email.';

export const listDoctors = (patientId) => care.listDoctors(patientId);

export async function shareWithDoctor(patientId, doctorEmail) {
  const doctor = await users.findByEmail(doctorEmail);
  if (!doctor || doctor.role !== ROLES.DOCTOR) throw badRequest(NO_DOCTOR, { email: NO_DOCTOR });
  await care.assign(doctor.id, patientId);
  return { id: doctor.id, name: doctor.name, email: doctor.email };
}

export async function revokeDoctor(patientId, doctorId) {
  if (!(await care.unassign(doctorId, patientId))) throw notFound('Doctor not found in your care team.');
}

export const listPatients = (doctorId, since) => care.listPatients(doctorId, since);

export async function getPatient(patientId) {
  const patient = await users.findById(patientId);
  if (!patient) throw notFound('Patient not found.');
  return patient;
}
