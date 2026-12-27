import { useEffect, useState } from 'react';
import { Icon } from '../Icons';
import { AnimeActor } from '../AnimeActors';
import { MODULE_META } from '../../data/moduleMeta';
import { stopNarration, subscribeAudioState } from '../../utils/sound';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', mobileLabel: 'Home', icon: 'home' },
  { id: 'lessons', label: 'Lessons', mobileLabel: 'Lessons', icon: 'book' },
  { id: 'practice', label: 'Practice', mobileLabel: 'Practice', icon: 'compass' },
  { id: 'revision', label: 'Revision', mobileLabel: 'Revision', icon: 'bookmark' },
  { id: 'quiz', label: 'Assessment', mobileLabel: 'Exam', icon: 'check-circle' },
];

const STAGE_TITLES = {
  welcome: MODULE_META.title,
  dashboard: 'Home',
  lessons: 'Lessons',
  revision: 'Word Book & Revision',
  practice: 'Practice',
  challenge: 'Word Games',
  quiz: 'Assessment',
  results: 'Assessment Results',
  finish: 'Progress & Certificate',
};

function BrandEmblem({ compact = false }) {
  return (
    <span className={`ds-brand-mark ${compact ? 'ds-brand-mark-sm' : ''}`} aria-hidden="true">
      <svg width={compact ? 18 : 20} height={compact ? 18 : 20} viewBox="0 0 24 24" fill="none">
        <path
          d="M4.5 6.5C4.5 5.4 5.4 4.5 6.5 4.5H11.2V18.5H6.5C5.4 18.5 4.5 17.6 4.5 16.5V6.5Z"
          fill="#FFFFFF"
          fillOpacity="0.92"
        />
        <path
          d="M19.5 6.5C19.5 5.4 18.6 4.5 17.5 4.5H12.8V18.5H17.5C18.6 18.5 19.5 17.6 19.5 16.5V6.5Z"
          fill="#D1F7F0"
          fillOpacity="0.95"
        />
        <circle cx="18.5" cy="5.5" r="2.5" fill="#FFB454" />
      </svg>
    </span>
  );
}

export function AppShell({
  stage,
  hero = 'leo',
  completedLessonsCount = 0,
  totalLessonsCount = 12,
  soundEnabled = true,
  lessonFocus = null,
  onToggleSound,
  onOpenSettings,
  onHome,
  onGo,
  children,
}) {
  const [audio, setAudio] = useState({ playing: false, url: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  const heroName = hero === 'mei' ? 'Mei' : 'Leo';
  const activeNavId = stage === 'results' ? 'quiz' : stage === 'challenge' ? 'practice' : stage;

  const renderUtilities = ({ compact = false } = {}) => (
    <div className="ds-topbar-actions">
      {!lessonFocus && stage !== 'welcome' ? (
        <button
          type="button"
          className={`ds-progress-chip ${stage === 'finish' ? 'is-active' : ''}`}
          onClick={() => onGo('finish')}
          aria-label={`Progress and certificate: ${completedLessonsCount} of ${totalLessonsCount} lessons completed`}
          title="View Progress & Certificate"
        >
          <Icon name="award" size={15} />
          <span>{completedLessonsCount}/{totalLessonsCount}</span>
        </button>
      ) : null}

      {audio.playing ? (
        <button
          type="button"
          className="ds-btn ds-btn-accent ds-btn-sm"
          onClick={() => stopNarration()}
          aria-label="Stop narration"
        >
          <Icon name="stop" size={14} />
          <span className="ds-hide-xs">Stop</span>
        </button>
      ) : null}

      <button
        type="button"
        className={`ds-btn ${soundEnabled ? 'ds-btn-outline' : 'ds-btn-soft'} ds-btn-sm ds-sound-btn`}
        onClick={onToggleSound}
        aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
        aria-pressed={soundEnabled}
      >
        <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={17} />
        <span className="ds-hide-xs">{soundEnabled ? 'Sound On' : 'Muted'}</span>
      </button>

      <button
        type="button"
        className={compact ? 'ds-icon-btn' : 'ds-profile-chip'}
        onClick={onOpenSettings}
        aria-label={`Learning settings (${heroName})`}
        title="Settings & Companion"
      >
        {compact ? (
          <Icon name="settings" size={18} />
        ) : (
          <>
            <span className="ds-profile-avatar" aria-hidden="true">
              <AnimeActor character={hero} mood="normal" size={28} />
            </span>
            <span className="ds-hide-md">{heroName}</span>
            <Icon name="settings" size={15} className="ds-profile-gear" />
          </>
        )}
      </button>
    </div>
  );

  // Welcome Shell
  if (stage === 'welcome') {
    return (
      <div className="ds-welcome-shell">
        <header className="ds-topnav no-print">
          <div className="ds-topnav-inner">
            <button type="button" className="ds-brand" onClick={onHome} aria-label="Intellia Primary 3 Home">
              <BrandEmblem />
              <span className="ds-brand-copy">
                <strong className="ds-brand-name">Intellia</strong>
                <span className="ds-brand-sub">Primary 3 · Vocabulary &amp; Spelling</span>
              </span>
            </button>

            <div className="ds-topnav-welcome-right">
              <button type="button" className="ds-btn ds-btn-outline ds-btn-sm ds-hide-xs" onClick={() => onGo('dashboard')}>
                <span>Dashboard</span>
                <Icon name="arrow-right" size={15} />
              </button>
              {renderUtilities({ compact: true })}
            </div>
          </div>
        </header>

        <main className="ds-welcome-main">{children}</main>
      </div>
    );
  }

  // Focused Active Lesson Navigation Mode (Back + Phase Progress + Sound, zero distraction)
  if (lessonFocus) {
    const { lesson, phaseIdx = 0, phaseStatuses = {}, onExit } = lessonFocus;
    const totalPhases = lesson?.phases?.length || 6;
    const currentPhase = lesson?.phases?.[phaseIdx] || lesson?.phases?.[0];

    return (
      <div className="ds-app-shell is-focused-mode">
        <header className="ds-topnav ds-topnav-focus no-print" aria-label="Focused lesson header">
          <div className="ds-topnav-inner ds-focus-inner">
            <div className="ds-focus-left">
              <button type="button" className="ds-btn ds-btn-outline ds-btn-sm" onClick={onExit}>
                <Icon name="back" size={16} />
                <span>All Lessons</span>
              </button>
              <div className="ds-focus-lesson-tag ds-hide-sm">
                <span className="ds-focus-code">{lesson.code}</span>
                <span className="ds-focus-title">{lesson.title}</span>
              </div>
            </div>

            <div className="ds-focus-progress" aria-label={`Phase ${phaseIdx + 1} of ${totalPhases}: ${currentPhase?.label}`}>
              <div className="ds-focus-dots" aria-hidden="true">
                {(lesson.phases || []).map((p, idx) => {
                  const st = phaseStatuses[p.id] || 'not-started';
                  const dotCls =
                    idx === phaseIdx
                      ? 'is-current'
                      : st === 'completed'
                      ? 'is-done'
                      : st === 'skipped'
                      ? 'is-skipped'
                      : st === 'in-progress'
                      ? 'is-in-progress'
                      : '';
                  return (
                    <span
                      key={p.id}
                      className={`ds-focus-dot ${dotCls}`}
                    />
                  );
                })}
              </div>
              <span className="ds-focus-phase-text">
                Phase {phaseIdx + 1}/{totalPhases}
                <span className="ds-hide-xs"> · {currentPhase?.label}</span>
              </span>
            </div>

            {renderUtilities({ compact: true })}
          </div>
        </header>

        <main className="ds-main-content is-focused">{children}</main>
      </div>
    );
  }

  // Standard Full-Width Top Navigation Studio Shell
  return (
    <div className="ds-app-shell">
      <header className="ds-topnav no-print" aria-label="Main navigation header">
        <div className="ds-topnav-inner">
          <div className="ds-topnav-left">
            <button type="button" className="ds-brand" onClick={onHome} aria-label="Go to Welcome page">
              <BrandEmblem compact />
              <span className="ds-brand-copy">
                <strong className="ds-brand-name">Intellia</strong>
                <span className="ds-brand-sub ds-hide-sm">P3 Vocabulary &amp; Spelling</span>
              </span>
            </button>
            <span className="ds-mobile-stage-title ds-tablet-only">{STAGE_TITLES[stage] || MODULE_META.title}</span>
          </div>

          <nav className="ds-topnav-links" aria-label="Primary sections">
            {NAV_ITEMS.map((item) => {
              const active = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ds-topnav-link ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onGo(item.id)}
                >
                  <Icon name={item.icon} size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {renderUtilities()}
        </div>
      </header>

      <main className="ds-main-content">{children}</main>

      <nav className="ds-mobile-nav no-print" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => {
          const active = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`ds-mobile-tab ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => onGo(item.id)}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}