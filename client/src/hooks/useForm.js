import { useCallback, useState } from 'react';
import { parseApiError } from '../api/client.js';

/**
 * Minimal form state: values, per-field errors and a form-level error.
 * `submit(validate, action)` runs client validation, then the async action,
 * mapping API errors ({ message, fields }) back onto the form.
 */
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = useCallback((e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((errs) => (errs[name] ? { ...errs, [name]: undefined } : errs));
  }, []);

  const submit = useCallback(
    async (validate, action) => {
      setFormError('');
      const result = validate ? validate(values) : { valid: true, errors: {} };
      setErrors(result.errors);
      if (!result.valid) return;

      setSubmitting(true);
      try {
        await action(values);
      } catch (err) {
        const { message, fields } = parseApiError(err);
        setErrors(fields);
        // Show the message at form level unless it is already shown next to a field.
        if (!Object.values(fields).includes(message)) setFormError(message);
      } finally {
        setSubmitting(false);
      }
    },
    [values],
  );

  return { values, setValues, errors, formError, submitting, onChange, submit };
}
