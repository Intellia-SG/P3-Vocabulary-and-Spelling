import { Icon } from './Icons';

export function FooterBar({ hintText, primaryLabel, onPrimary, primaryDisabled = false, primaryVariant = 'primary', secondaryLabel, onSecondary }) {
  return (
    <footer className="action-footer">
      <div className="action-footer-inner">
        <span className="small-label">{hintText}</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {secondaryLabel && onSecondary ? (
            <button type="button" className="btn btn-outline" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          ) : null}
          {primaryLabel && onPrimary ? (
            <button
              type="button"
              className={`btn ${primaryVariant === 'secondary' ? 'btn-secondary' : 'btn-primary'}`}
              onClick={onPrimary}
              disabled={primaryDisabled}
            >
              <span>{primaryLabel}</span>
              <Icon name="next" size={18} />
            </button>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
