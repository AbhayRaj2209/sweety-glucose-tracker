import { localToday, MAX_READINGS_PER_DAY, READING_SLOTS } from '@sweety/shared';
import { Link } from 'react-router-dom';
import { Button, Card, Icon, PageHeader, Skeleton } from '../../components/ui/index.js';
import { firstName, formatLongDate, greeting } from '../../lib/format.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useReadingDialog } from '../readings/useReadingDialog.jsx';
import { ReportCard } from '../reports/ReportCard.jsx';
import { MonthChart } from '../reports/ReportView.jsx';
import { useReportSummary } from '../reports/useReports.js';
import { SlotTile } from './SlotTile.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const today = localToday();
  const { data, isPending } = useReportSummary(undefined, today);
  const { openCreate, openEdit, dialog } = useReadingDialog();

  const todays = data?.daily.readings ?? [];
  const bySlot = Object.fromEntries(todays.map((r) => [r.slot, r]));
  const logged = todays.length;
  const dayFull = logged >= MAX_READINGS_PER_DAY;

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${firstName(user.name)}`}
        description={formatLongDate(today)}
        actions={
          <Button onClick={() => openCreate()} disabled={dayFull} title={dayFull ? 'All four readings logged today' : undefined}>
            <Icon name="plus" size={16} /> Add reading
          </Button>
        }
      />

      <div className="stack" style={{ '--gap': '20px' }}>
        <Card
          title="Today"
          subtitle={`${logged} of ${MAX_READINGS_PER_DAY} readings logged`}
          actions={<Link to="/readings">View all readings</Link>}
        >
          <div className="progress" style={{ marginBottom: 16 }} aria-hidden="true">
            <div className="progress__bar" style={{ width: `${(logged / MAX_READINGS_PER_DAY) * 100}%` }} />
          </div>
          <div className="grid grid--4">
            {READING_SLOTS.map((slot) =>
              isPending ? (
                <Skeleton key={slot.value} height={128} />
              ) : (
                <SlotTile
                  key={slot.value}
                  slot={slot}
                  reading={bySlot[slot.value]}
                  onAdd={() => openCreate({ date: today, slot: slot.value })}
                  onEdit={() => openEdit(bySlot[slot.value])}
                />
              ),
            )}
          </div>
        </Card>

        {data && (
          <div className="grid grid--auto">
            <ReportCard title="Month to date" report={data.monthToDate} emptyMessage="No readings so far this month." />
            <ReportCard title="Last month" report={data.monthly} emptyMessage="No readings last month." />
          </div>
        )}

        <MonthChart month={today.slice(0, 7)} />
      </div>

      {dialog}
    </>
  );
}
