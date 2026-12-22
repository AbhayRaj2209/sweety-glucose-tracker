import { PageHeader } from '../../components/ui/index.js';
import { ReportView } from './ReportView.jsx';

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports"
        description="Highest, lowest and average readings for the selected day, this month so far and last month."
      />
      <ReportView />
    </>
  );
}
