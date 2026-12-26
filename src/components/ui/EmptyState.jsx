import { Icon } from '../Icons';

export function EmptyState({ icon = 'book', title, description, action = null }) {
  return (
    <div className="ds-empty">
      <div className="ds-empty-icon" aria-hidden="true">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="ds-empty-title">{title}</h3>
      <p className="ds-empty-desc">{description}</p>
      {action ? <div className="ds-empty-action">{action}</div> : null}
    </div>
  );
}
