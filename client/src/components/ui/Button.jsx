const cx = (...classes) => classes.filter(Boolean).join(' ');

export function Button({ variant = 'primary', size, block, loading, disabled, className, children, ...props }) {
  return (
    <button
      type="button"
      className={cx('btn', `btn--${variant}`, size && `btn--${size}`, block && 'btn--block', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? 'Please wait…' : children}
    </button>
  );
}

export function IconButton({ label, danger, className, children, ...props }) {
  return (
    <button
      type="button"
      className={cx('icon-btn', danger && 'icon-btn--danger', className)}
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </button>
  );
}
