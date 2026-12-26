export function Badge({ tone = 'brand', children, className = '' }) {
  return <span className={`ds-badge ds-badge-${tone} ${className}`.trim()}>{children}</span>;
}
