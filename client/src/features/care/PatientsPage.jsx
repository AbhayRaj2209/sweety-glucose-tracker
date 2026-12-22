import { Link } from 'react-router-dom';
import { GlucoseValue } from '../../components/GlucoseValue.jsx';
import { Card, EmptyState, Icon, Loading, PageHeader } from '../../components/ui/index.js';
import { formatDate } from '../../lib/format.js';
import { usePatients } from './useCare.js';

export default function PatientsPage() {
  const { data, isPending } = usePatients();

  return (
    <>
      <PageHeader title="Patients" description="Patients who have shared their glucose readings with you." />

      <Card title="Your patients" subtitle="Average and count cover the last 30 days" bodyless>
        {isPending ? (
          <Loading />
        ) : data.data.length === 0 ? (
          <EmptyState icon="users" title="No patients yet">
            Patients can add you from their Care team page using your email address.
          </EmptyState>
        ) : (
          <ul className="list">
            {data.data.map((p) => (
              <li key={p.id}>
                <Link to={`/patients/${p.id}`} className="list__item">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 560 }}>{p.name}</div>
                    <div className="subtle">
                      {p.lastReadingDate ? `Last reading ${formatDate(p.lastReadingDate)}` : 'No readings yet'}
                    </div>
                  </div>
                  <div className="row" style={{ '--gap': '16px', flexWrap: 'nowrap' }}>
                    <div style={{ textAlign: 'right' }}>
                      <GlucoseValue value={p.recentAvg} />
                      <div className="subtle num">{p.recentCount} readings</div>
                    </div>
                    <Icon name="chevronRight" className="muted" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
