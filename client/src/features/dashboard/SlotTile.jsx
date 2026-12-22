import { GlucoseValue } from '../../components/GlucoseValue.jsx';
import { Button } from '../../components/ui/index.js';
import { glucoseBand } from '../../lib/format.js';

const BAND_LABELS = { low: 'Low', ok: 'In range', high: 'High' };

/** One of today's four slots: shows the reading, or a prompt to log it. */
export function SlotTile({ slot, reading, onAdd, onEdit }) {
  if (!reading) {
    return (
      <div className="slot-tile slot-tile--empty">
        <span className="slot-tile__label">{slot.label}</span>
        <span className="subtle">Not logged yet</span>
        <button type="button" className="slot-tile__add" onClick={onAdd}>
          + Log reading
        </button>
      </div>
    );
  }

  const band = glucoseBand(reading.value);
  return (
    <div className="slot-tile">
      <span className="slot-tile__label">{slot.label}</span>
      <GlucoseValue value={reading.value} className="slot-tile__value" />
      <div className="slot-tile__footer">
        <span className={`slot-tile__band glucose--${band}`}>{BAND_LABELS[band]}</span>
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Edit
        </Button>
      </div>
    </div>
  );
}
