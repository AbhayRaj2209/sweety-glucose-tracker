import { z } from 'zod';
import { isoDate, yearMonth } from '../../lib/schemas.js';
import { validate } from '../../middleware/validate.js';
import * as reportsService from './reports.service.js';

const summaryQuery = z.object({ date: isoDate.optional() });
const trendQuery = z.object({ month: yearMonth.optional() });

// Exported as middleware chains so the same handlers serve both
// /api/reports (patient) and /api/patients/:patientId/reports (doctor).

export const summary = [
  validate({ query: summaryQuery }),
  async (req, res) => {
    const date = req.valid.query.date ?? req.today;
    res.json(await reportsService.getSummary(req.subjectId, date));
  },
];

export const trend = [
  validate({ query: trendQuery }),
  async (req, res) => {
    const month = req.valid.query.month ?? req.today.slice(0, 7);
    res.json(await reportsService.getTrend(req.subjectId, month));
  },
];
