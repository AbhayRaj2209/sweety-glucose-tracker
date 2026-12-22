import { isValidTimeZone, todayIn } from '@sweety/shared';
import { config } from '../config/env.js';

/**
 * "Today" depends on where the patient is. The web client sends its IANA zone in
 * X-Timezone; otherwise we fall back to APP_TIMEZONE. Sets req.today = 'YYYY-MM-DD'.
 */
export function clientToday(req, _res, next) {
  const zone = req.get('x-timezone');
  req.timeZone = isValidTimeZone(zone) ? zone : config.APP_TIMEZONE;
  req.today = todayIn(req.timeZone);
  next();
}
