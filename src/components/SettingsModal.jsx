import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { AnimeActor } from './AnimeActors';
import { Icon } from './Icons';

export function SettingsModal({
  open,
  hero = 'leo',
  soundEnabled = true,
  onSelectHero,
  onToggleSound,
  onRequestReset,
  onClose,
}) {
  return (
    <Modal open={open} titleId="settings-title" title="Learning Settings" onClose={onClose} maxWidth={500}>
      <div className="ds-settings-stack">
        <div className="ds-settings-group">
          <div className="ds-settings-label">Study Companion</div>
          <p className="ds-settings-help">Choose who appears alongside Pip during story lessons.</p>
          <div className="ds-companion-grid">
            {[
              { id: 'leo', name: 'Leo', role: 'Curious Learner' },
              { id: 'mei', name: 'Mei', role: 'Story Explorer' },
            ].map((c) => {
              const active = hero === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`ds-companion-option ${active ? 'is-selected' : ''}`}
                  onClick={() => onSelectHero?.(c.id)}
                  aria-pressed={active}
                >
                  <AnimeActor character={c.id} mood="normal" size={44} />
                  <span>
                    <strong>{c.name}</strong>
                    <small>{c.role}</small>
                  </span>
                  {active ? <Icon name="check-circle" size={18} className="ds-companion-check" /> : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="ds-settings-group ds-settings-row">
          <div>
            <div className="ds-settings-label">Voice &amp; Sound Effects</div>
            <p className="ds-settings-help">Controls narration across lessons, mini-games, practice, and exams.</p>
          </div>
          <Button
            variant={soundEnabled ? 'primary' : 'outline'}
            size="sm"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
          >
            <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
            <span>{soundEnabled ? 'On' : 'Muted'}</span>
          </Button>
        </div>

        <div className="ds-settings-note">
          <Icon name="info" size={16} />
          <span>Progress is saved privately on this device only. No account or personal information is collected.</span>
        </div>

        <div className="ds-settings-danger">
          <div>
            <div className="ds-settings-label">Reset Progress</div>
            <p className="ds-settings-help">Clear completed lessons, practice history, saved exam answers, and writing drafts.</p>
          </div>
          <Button
            variant="danger-outline"
            size="sm"
            onClick={() => {
              onClose?.();
              onRequestReset?.();
            }}
          >
            <Icon name="trash" size={16} />
            <span>Reset</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
