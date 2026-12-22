import { http } from './client.js';

const data = (promise) => promise.then((res) => res.data);

export const authApi = {
  login: (body) => data(http.post('/auth/login', body)),
  register: (body) => data(http.post('/auth/register', body)),
  logout: () => data(http.post('/auth/logout')),
  me: () => data(http.get('/auth/me')),
};

export const readingsApi = {
  list: (params) => data(http.get('/readings', { params })),
  create: (body) => data(http.post('/readings', body)),
  update: (id, body) => data(http.put(`/readings/${id}`, body)),
  remove: (id) => data(http.delete(`/readings/${id}`)),
};

/**
 * Reports and history can be read for the signed-in patient (`patientId` omitted)
 * or by a doctor for one of their patients.
 */
const subjectBase = (patientId) => (patientId ? `/patients/${patientId}` : '');

export const reportsApi = {
  summary: (patientId, date) => data(http.get(`${subjectBase(patientId)}/reports`, { params: { date } })),
  trend: (patientId, month) => data(http.get(`${subjectBase(patientId)}/reports/trend`, { params: { month } })),
  readings: (patientId, params) =>
    data(http.get(patientId ? `/patients/${patientId}/readings` : '/readings', { params })),
};

export const careApi = {
  doctors: () => data(http.get('/care-team')),
  share: (email) => data(http.post('/care-team', { email })),
  revoke: (doctorId) => data(http.delete(`/care-team/${doctorId}`)),
  patients: () => data(http.get('/patients')),
  patient: (id) => data(http.get(`/patients/${id}`)),
};
