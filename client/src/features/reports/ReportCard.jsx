import { GlucoseValue } from '../../components/GlucoseValue.jsx';
import { Card, EmptyState } from '../../components/ui/index.js';
import { formatRange, glucoseBand } from '../../lib/format.js';

function Stat({ label, children }) {
  return (
    <div>
      <div className="stat__label">{label}</div>
      <div className="stat__value">{children}</div>
    </div>
  );
}

/** Highest / lowest / average / count for one report period. */
export function ReportCard({ title, report, emptyMessage, children }) {
  const { range, stats } = report;
  const isEmpty = stats.count === 0;

  return (
    <Card className="report-card">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h3>{title}</h3>
        <span className="report-card__range num">{formatRange(range)}</span>
      </div>

      {isEmpty ? (
        <EmptyState compact title="No readings for this period">
          {emptyMessage}
        </EmptyState>
      ) : (
        <>
          <div className="report-card__avg">
            <strong className={`glucose--${glucoseBand(stats.avg)}`}>{stats.avg.toFixed(1)}</strong>
            <span className="glucose__unit">mg/dl average</span>
          </div>
          <div className="report-card__count num">
            {stats.count} reading{stats.count === 1 ? '' : 's'}
          </div>
          <div className="stats">
            <Stat label="Highest">
              <GlucoseValue value={stats.max} unit={false} />
            </Stat>
            <Stat label="Lowest">
              <GlucoseValue value={stats.min} unit={false} />
            </Stat>
            <Stat label="Readings">
              <span className="num">{stats.count}</span>
            </Stat>
          </div>
          {children}
        </>
      )}
    </Card>
  );
}
