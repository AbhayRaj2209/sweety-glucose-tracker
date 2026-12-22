import { getMonthRange, PAGINATION, READING_SLOTS } from '@sweety/shared';
import { useState } from 'react';
import { Card, EmptyState, Field, Input, Loading, Pagination, Select } from '../../components/ui/index.js';
import { ReadingsTable } from './ReadingsTable.jsx';
import { useReadingsList } from './useReadings.js';

const SLOT_FILTER = [{ value: '', label: 'All slots' }, ...READING_SLOTS];

/**
 * Filterable, paginated reading history. Editable when onEdit/onDelete are given;
 * read-only for doctors (patientId set).
 */
export function ReadingsHistory({ patientId, onEdit, onDelete, emptyAction, title = 'History' }) {
  const [filters, setFilters] = useState({ month: '', slot: '' });
  const [page, setPage] = useState(1);

  const params = {
    page,
    limit: PAGINATION.DEFAULT_LIMIT,
    ...(filters.month && getMonthRange(filters.month)),
    ...(filters.slot && { slot: filters.slot }),
  };
  const { data, isPending, isError, isFetching } = useReadingsList(params, patientId);

  const onFilter = (e) => {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(1);
  };

  const hasFilters = Boolean(filters.month || filters.slot);

  return (
    <Card title={title} bodyless>
      <div className="toolbar">
        <Field label="Month">
          <Input type="month" name="month" value={filters.month} onChange={onFilter} />
        </Field>
        <Field label="Time slot">
          <Select name="slot" value={filters.slot} onChange={onFilter} options={SLOT_FILTER} />
        </Field>
        {isFetching && !isPending && <span className="spinner" aria-label="Updating" />}
      </div>

      {isPending ? (
        <Loading />
      ) : isError ? (
        <EmptyState title="Could not load readings">Please refresh the page and try again.</EmptyState>
      ) : data.data.length === 0 ? (
        <EmptyState icon="calendar" title={hasFilters ? 'No readings match these filters' : 'No readings yet'} action={!hasFilters && emptyAction}>
          {hasFilters ? 'Try a different month or slot.' : 'Readings you log will appear here.'}
        </EmptyState>
      ) : (
        <>
          <ReadingsTable readings={data.data} onEdit={onEdit} onDelete={onDelete} />
          <Pagination pagination={data.pagination} onPageChange={setPage} />
        </>
      )}
    </Card>
  );
}
