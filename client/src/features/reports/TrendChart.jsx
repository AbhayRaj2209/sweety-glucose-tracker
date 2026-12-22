import { getMonthRange, GLUCOSE_BANDS, READING_SLOTS } from '@sweety/shared';
import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDate, slotLabel } from '../../lib/format.js';

const SERIES_COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)'];

/** One row per day of the month with a column per slot, so every slot gets its own line. */
function toDailyRows(month, readings) {
  const { to } = getMonthRange(month);
  const days = Number(to.slice(8));
  const rows = Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    date: `${month}-${String(i + 1).padStart(2, '0')}`,
  }));
  for (const { date, slot, value } of readings) rows[Number(date.slice(8)) - 1][slot] = value;
  return rows;
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__title">{formatDate(row.date)}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="chart-tooltip__row">
          <span style={{ color: p.color }}>{slotLabel(p.dataKey)}</span>
          <strong className="num">{p.value}</strong>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ month, readings }) {
  const rows = useMemo(() => toDailyRows(month, readings), [month, readings]);
  const top = Math.max(250, Math.ceil(Math.max(...readings.map((r) => r.value)) / 50) * 50);
  const ticks = Array.from({ length: top / 50 }, (_, i) => (i + 1) * 50);

  return (
    <div className="stack" style={{ '--gap': '12px' }}>
      <div className="chart-legend" aria-hidden="true">
        {READING_SLOTS.map((s, i) => (
          <span key={s.value}>
            <i style={{ background: SERIES_COLORS[i] }} />
            {s.label}
          </span>
        ))}
        <span>
          <i style={{ background: 'var(--ok-soft)', height: 10 }} />
          Target range {GLUCOSE_BANDS.LOW_BELOW}–{GLUCOSE_BANDS.HIGH_ABOVE}
        </span>
      </div>
      <div className="chart" role="img" aria-label={`Line chart of ${readings.length} readings this month`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <ReferenceArea y1={GLUCOSE_BANDS.LOW_BELOW} y2={GLUCOSE_BANDS.HIGH_ABOVE} fill="var(--ok-soft)" fillOpacity={0.6} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              tick={{ fill: 'var(--text-subtle)', fontSize: 12 }}
              interval="preserveStartEnd"
              minTickGap={12}
            />
            <YAxis
              domain={[40, top]}
              ticks={ticks}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--text-subtle)', fontSize: 12 }}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border-strong)' }} />
            {READING_SLOTS.map((s, i) => (
              <Line
                key={s.value}
                type="monotone"
                dataKey={s.value}
                stroke={SERIES_COLORS[i]}
                strokeWidth={2}
                dot={{ r: 2.5, strokeWidth: 0, fill: SERIES_COLORS[i] }}
                activeDot={{ r: 4 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
