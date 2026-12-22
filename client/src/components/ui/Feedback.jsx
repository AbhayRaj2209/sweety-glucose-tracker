import { Icon } from './Icon.jsx';

export function Alert({ variant = 'error', children }) {
  if (!children) return null;
  return (
    <div className={`alert alert--${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

export function EmptyState({ icon = 'chart', title, children, action, compact }) {
  return (
    <div className={`empty${compact ? ' empty--compact' : ''}`}>
      {!compact && <Icon name={icon} className="empty__icon" size={40} strokeWidth={1.4} />}
      <p className="empty__title">{title}</p>
      {children && <p>{children}</p>}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}

export function Skeleton({ height = 16, width = '100%', style }) {
  return <div className="skeleton" style={{ height, width, ...style }} aria-hidden="true" />;
}
