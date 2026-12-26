export function Card({ className = '', tone = 'default', padding = 'md', children, ...rest }) {
  const cls = `ds-card ds-card-${tone} ds-pad-${padding} ${className}`.trim();
  return (
    <div className={cls} {...rest}>
      {children}
    </div>
  );
}
