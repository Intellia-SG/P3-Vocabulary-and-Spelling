import { Icon } from './Icons';

export function FeedbackPanel({ state, title, message, onRetry }) {
  if (!state) return null;
  const cls = state === 'correct' ? 'is-correct' : state === 'hint' ? 'is-hint' : 'is-retry';
  const icon = state === 'correct' ? 'check' : state === 'hint' ? 'hint' : 'retry';
  return (
    <aside className={`feedback-panel ${cls}`} aria-live="polite">
      <div className={`feedback-title ${cls}`}>
        <Icon name={icon} size={16} />
        <span>{title}</span>
      </div>
      <p style={{ marginBottom: onRetry ? 12 : 0 }}>{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          <Icon name="retry" size={16} />
          <span>Try again</span>
        </button>
      ) : null}
    </aside>
  );
}
