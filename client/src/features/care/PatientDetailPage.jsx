import { Link, useParams } from 'react-router-dom';
import { Card, EmptyState, Icon, Loading, PageHeader } from '../../components/ui/index.js';
import { ReadingsHistory } from '../readings/ReadingsHistory.jsx';
import { ReportView } from '../reports/ReportView.jsx';
import { usePatient } from './useCare.js';

export default function PatientDetailPage() {
  const { patientId } = useParams();
  const { data, isPending, isError } = usePatient(patientId);

  if (isPending) return <Loading />;
  if (isError) {
    return (
      <Card>
        <EmptyState icon="users" title="Patient not found" action={<Link to="/patients">Back to patients</Link>}>
          This patient may have removed your access.
        </EmptyState>
      </Card>
    );
  }

  return (
    <>
      <Link to="/patients" className="row muted" style={{ '--gap': '4px', marginBottom: 12, fontSize: '0.9rem' }}>
        <Icon name="chevronLeft" size={16} /> All patients
      </Link>
      <PageHeader title={data.data.name} description={`${data.data.email} · read-only view`} />

      <div className="stack" style={{ '--gap': '20px' }}>
        <ReportView patientId={patientId} />
        <ReadingsHistory patientId={patientId} title="Reading history" />
      </div>
    </>
  );
}
