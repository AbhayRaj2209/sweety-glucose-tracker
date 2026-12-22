import * as readingsService from './readings.service.js';

// `req.subjectId` is the user whose data is being read: the patient themself,
// or a patient a doctor has been given access to (see care.middleware.js).

export async function list(req, res) {
  res.json(await readingsService.list(req.subjectId, req.valid.query));
}

export async function get(req, res) {
  res.json({ data: await readingsService.get(req.user.id, req.valid.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ data: await readingsService.create(req.user.id, req.valid.body) });
}

export async function update(req, res) {
  res.json({ data: await readingsService.update(req.user.id, req.valid.params.id, req.valid.body) });
}

export async function remove(req, res) {
  await readingsService.remove(req.user.id, req.valid.params.id);
  res.status(204).end();
}
