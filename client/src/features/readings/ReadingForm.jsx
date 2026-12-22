import { GLUCOSE_MAX, GLUCOSE_MIN, localToday, READING_SLOTS, validateReading } from '@sweety/shared';
import { Alert, Button, Field, Input, Select } from '../../components/ui/index.js';
import { useForm } from '../../hooks/useForm.js';

/**
 * Add/edit form for a single reading. Validates with the same rules as the API, then
 * calls `onSubmit({ date, slot, value })`. API errors (e.g. duplicate slot) are shown inline.
 */
export function ReadingForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save reading', today = localToday() }) {
  const { values, errors, formError, submitting, onChange, submit } = useForm({
    date: today,
    slot: '',
    value: '',
    ...initialValues,
    ...(initialValues?.value !== undefined && { value: String(initialValues.value) }),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    submit(
      (vals) => validateReading(vals, { today }),
      (vals) => onSubmit({ date: vals.date, slot: vals.slot, value: Number(vals.value) }),
    );
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate aria-label="Reading form">
      <Alert>{formError}</Alert>

      <div className="form-row">
        <Field label="Date" error={errors.date}>
          <Input type="date" name="date" max={today} value={values.date} onChange={onChange} />
        </Field>
        <Field label="Time slot" error={errors.slot}>
          <Select
            name="slot"
            value={values.slot}
            onChange={onChange}
            placeholder="Choose a slot"
            options={READING_SLOTS}
          />
        </Field>
      </div>

      <Field label="Glucose value" error={errors.value} hint={`Whole number, ${GLUCOSE_MIN}–${GLUCOSE_MAX}.`}>
        <Input
          type="number"
          name="value"
          inputMode="numeric"
          step="1"
          placeholder="e.g. 110"
          suffix="mg/dl"
          value={values.value}
          onChange={onChange}
        />
      </Field>

      <div className="modal__actions">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
