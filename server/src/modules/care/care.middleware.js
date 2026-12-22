import { notFound } from '../../lib/errors.js';
import * as care from './care.repository.js';

/** The signed-in patient is reading their own data. */
export function asSelf(req, _res, next) {
  req.subjectId = req.user.id;
  next();
}

/**
 * A doctor is reading a patient's data: only allowed when that patient has shared access.
 * Unknown and unshared patients both return 404 so ids can't be probed.
 */
export async function asAssignedPatient(req, _res, next) {
  const patientId = Number(req.params.patientId);
  if (!Number.isInteger(patientId) || !(await care.isAssigned(req.user.id, patientId))) {
    throw notFound('Patient not found.');
  }
  req.subjectId = patientId;
  next();
}
