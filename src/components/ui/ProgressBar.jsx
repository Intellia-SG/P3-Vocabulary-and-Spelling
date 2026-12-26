export function ProgressBar({ value = 0, max = 100, label, tone = 'brand', size = 'md' }) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));
  return (
    <div className="ds-progress-wrap">
      {label ? (
        <div className="ds-progress-meta">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      ) : null}
      <div
        className={`ds-progress ds-progress-${size}`}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label || 'Progress'}
      >
        <div className={`ds-progress-fill ds-fill-${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
