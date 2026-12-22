import { localToday } from '@sweety/shared';
import { useState } from 'react';
import { GlucoseValue } from '../../components/GlucoseValue.jsx';
import { Card, EmptyState, Field, Input, Loading, Skeleton } from '../../components/ui/index.js';
import { formatMonth, slotLabel } from '../../lib/format.js';
import { ReportCard } from './ReportCard.jsx';
import { TrendChart } from './TrendChart.jsx';
import { useReportSummary, useTrend } from './useReports.js';

function DailyReadings({ readings }) {
  return (
    <ul className="list" style={{ marginTop: 16, borderTop: '1px solid var(--border)' }}>
      {readings.map((r) => (
        <li key={r.id} className="list__item" style={{ padding: '10px 0' }}>
          <span className="muted">{slotLabel(r.slot)}</span>
          <GlucoseValue value={r.value} />
        </li>
      ))}
    </ul>
  );
}

export function MonthChart({ patientId, month }) {
  const { data, isPending } = useTrend(patientId, month);
  return (
    <Card title="Readings over the month" subtitle={formatMonth(month)}>
      {isPending ? (
        <Skeleton height={300} />
      ) : data.readings.length === 0 ? (
        <EmptyState title="Nothing to chart yet">Log a few readings this month to see the trend.</EmptyState>
      ) : (
        <TrendChart month={month} readings={data.readings} />
      )}
    </Card>
  );
}

/** Date picker + daily / month-to-date / monthly reports + chart. Used by patients and doctors. */
export function ReportView({ patientId }) {
  const today = localToday();
  const [date, setDate] = useState(today);
  const { data, isPending, isError } = useReportSummary(patientId, date);

  return (
    <div className="stack" style={{ '--gap': '20px' }}>
      <div className="row">
        <Field label="Report date">
          <Input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </Field>
      </div>

      {isPending ? (
        <Loading />
      ) : isError ? (
        <Card>
          <EmptyState title="Could not load reports">Please refresh the page and try again.</EmptyState>
        </Card>
      ) : (
        <div className="grid grid--3">
          <ReportCard title="Daily" report={data.daily} emptyMessage="No readings were logged on this day.">
            <DailyReadings readings={data.daily.readings} />
          </ReportCard>
          <ReportCard title="Month to date" report={data.monthToDate} emptyMessage="No readings so far this month." />
          <ReportCard title="Monthly" report={data.monthly} emptyMessage="No readings last month." />
        </div>
      )}

      <MonthChart patientId={patientId} month={date.slice(0, 7)} />
    </div>
  );
}
