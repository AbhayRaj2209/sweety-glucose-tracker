import { cloneElement, useId } from 'react';

/**
 * Label + control + hint/error, with the accessibility wiring done once.
 * The single child (input/select) receives id, aria-invalid and aria-describedby.
 */
export function Field({ label, error, hint, children }) {
  const id = useId();
  const messageId = `${id}-msg`;
  const describedBy = error || hint ? messageId : undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': describedBy,
      })}
      {error ? (
        <span id={messageId} className="field__error" role="alert">
          {error}
        </span>
      ) : (
        hint && (
          <span id={messageId} className="field__hint">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

export function Input({ suffix, ...props }) {
  const input = <input className="input" {...props} />;
  if (!suffix) return input;
  return (
    <div className="input-suffix">
      {input}
      <span className="input-suffix__text">{suffix}</span>
    </div>
  );
}

export function Select({ options, placeholder, ...props }) {
  return (
    <select className="select" {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
