import { glucoseBand } from '../lib/format.js';

const BAND_TITLES = { low: 'Below 70 mg/dl', ok: '70–180 mg/dl', high: 'Above 180 mg/dl' };

export function GlucoseValue({ value, unit = true, className = '' }) {
  if (value === null || value === undefined) return <span className="subtle">—</span>;
  const band = glucoseBand(value);
  return (
    <span className={`glucose glucose--${band} ${className}`} title={BAND_TITLES[band]}>
      {value}
      {unit && <span className="glucose__unit">mg/dl</span>}
    </span>
  );
}
