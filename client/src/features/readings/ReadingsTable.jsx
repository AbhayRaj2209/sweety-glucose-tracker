import { GlucoseValue } from '../../components/GlucoseValue.jsx';
import { Icon, IconButton } from '../../components/ui/index.js';
import { formatDate, slotLabel } from '../../lib/format.js';

/** Readings table that collapses into stacked rows on small screens. */
export function ReadingsTable({ readings, onEdit, onDelete }) {
  const editable = Boolean(onEdit || onDelete);

  return (
    <div className="table-wrap">
      <table className="table table--responsive">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time slot</th>
            <th>Value</th>
            {editable && (
              <th className="table__actions">
                <span className="visually-hidden">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {readings.map((r) => (
            <tr key={r.id}>
              <td data-cell="date" className="num">
                {formatDate(r.date)}
              </td>
              <td data-cell="slot">{slotLabel(r.slot)}</td>
              <td data-cell="value">
                <GlucoseValue value={r.value} />
              </td>
              {editable && (
                <td data-cell="actions" className="table__actions">
                  <IconButton label={`Edit ${slotLabel(r.slot)} reading on ${formatDate(r.date)}`} onClick={() => onEdit(r)}>
                    <Icon name="edit" />
                  </IconButton>
                  <IconButton
                    danger
                    label={`Delete ${slotLabel(r.slot)} reading on ${formatDate(r.date)}`}
                    onClick={() => onDelete(r)}
                  >
                    <Icon name="trash" />
                  </IconButton>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
