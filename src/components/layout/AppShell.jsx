import { useEffect, useState } from 'react';
import { Icon } from '../Icons';
import { AnimeActor } from '../AnimeActors';
import { MODULE_META } from '../../data/moduleMeta';
import { stopNarration, subscribeAudioState } from '../../utils/sound';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', mobileLabel: 'Home', icon: 'home' },
  { id: 'lessons', label: 'Lessons', mobileLabel: 'Lessons', icon: 'book' },
  { id: 'revision', label: 'Word Book', mobileLabel: 'Word Book', icon: 'bookmark' },
  { id: 'practice', label: 'Practice', mobileLabel: 'Practice', icon: 'compass' },
  { id: 'challenge', label: 'Word Games', mobileLabel: 'Games', icon: 'gamepad', desktopOnly: true },
  { id: 'quiz', label: 'Assessment', mobileLabel: 'Exam', icon: 'check-circle' },
  { id: 'finish', label: 'Progress', mobileLabel: 'Progress', icon: 'award', desktopOnly: true },
];

const STAGE_TITLES = {
  welcome: MODULE_META.title,
  dashboard: 'Home Dashboard',
  lessons: 'Lessons',
  revision: 'My Word Book & Revision',
  practice: 'Practice Sets',
  challenge: 'Word Games',
  quiz: 'Assessment',
  results: 'Assessment Results',
  finish: 'Progress & Certificate',
};

export function AppShell({
  stage,
  hero = 'leo',
  completedLessonsCount = 0,
  totalLessonsCount = 12,
  soundEnabled = true,
  onToggleSound,
  onOpenSettings,
  onHome,
  onGo,
  children,
}) {
  const [audio, setAudio] = useState({ playing: false, url: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  const heroName = hero === 'mei' ? 'Mei' : 'Leo';
  const activeNavId = stage === 'results' ? 'quiz' : stage;

  // Focused top-bar-only shell on the Welcome screen (no sidebar clutter during onboarding)
  if (stage === 'welcome') {
    return (
      <div className="ds-welcome-shell">
        <header className="ds-topbar ds-topbar-welcome no-print">
          <div className="ds-topbar-welcome-inner">
            <button type="button" className="ds-brand" onClick={onHome} aria-label="Intellia Primary 3 Home">
              <span className="ds-brand-mark" aria-hidden="true">I</span>
              <span className="ds-brand-copy">
                <strong className="ds-brand-name">Intellia</strong>
                <span className="ds-brand-sub">Primary 3 · AEIS English</span>
              </span>
            </button>

            <div className="ds-topbar-actions">
              {audio.playing ? (
                <button type="button" className="ds-btn ds-btn-accent ds-btn-sm" onClick={() => stopNarration()}>
                  <Icon name="stop" size={14} />
                  <span className="ds-hide-xs">Stop Audio</span>
                </button>
              ) : null}
              <button
                type="button"
                className={`ds-btn ${soundEnabled ? 'ds-btn-outline' : 'ds-btn-soft'} ds-btn-sm`}
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
                aria-pressed={soundEnabled}
              >
                <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={17} />
                <span className="ds-hide-xs">{soundEnabled ? 'Sound On' : 'Muted'}</span>
              </button>
              <button
                type="button"
                className="ds-icon-btn"
                onClick={onOpenSettings}
                aria-label="Open Settings"
                title="Settings"
              >
                <Icon name="settings" size={18} />
              </button>
            </div>
          </div>
        </header>

        <main className="ds-welcome-main">{children}</main>
      </div>
    );
  }

  return (
    <div className="ds-app-shell">
      <aside className="ds-sidebar no-print" aria-label="Main navigation">
        <div className="ds-sidebar-top">
          <button type="button" className="ds-brand" onClick={onHome} aria-label="Go to Welcome page">
            <span className="ds-brand-mark" aria-hidden="true">I</span>
            <span className="ds-brand-copy">
              <strong className="ds-brand-name">Intellia</strong>
              <span className="ds-brand-sub">P3 Vocabulary &amp; Spelling</span>
            </span>
          </button>

          <nav className="ds-sidebar-nav" aria-label="Sections">
            {NAV_ITEMS.map((item) => {
              const active = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ds-nav-item ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onGo(item.id)}
                >
                  <Icon name={item.icon} size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="ds-sidebar-footer">
          <button type="button" className="ds-profile-btn" onClick={onOpenSettings} aria-label="Open learner settings">
            <span className="ds-profile-avatar" aria-hidden="true">
              <AnimeActor character={hero} mood="normal" size={34} />
            </span>
            <span className="ds-profile-copy">
              <strong>{heroName}</strong>
              <small>{completedLessonsCount}/{totalLessonsCount} lessons done</small>
            </span>
            <Icon name="settings" size={16} className="ds-profile-gear" />
          </button>
        </div>
      </aside>

      <div className="ds-app-body">
        <header className="ds-topbar no-print">
          <div className="ds-topbar-left">
            <button type="button" className="ds-brand ds-mobile-only" onClick={onHome} aria-label="Intellia Home">
              <span className="ds-brand-mark ds-brand-mark-sm" aria-hidden="true">I</span>
            </button>
            <span className="ds-topbar-title">{STAGE_TITLES[stage] || MODULE_META.title}</span>
          </div>

          <div className="ds-topbar-actions">
            <span className="ds-progress-pill ds-hide-sm" aria-label={`${completedLessonsCount} of ${totalLessonsCount} lessons completed`}>
              {completedLessonsCount} / {totalLessonsCount} Lessons
            </span>

            {audio.playing ? (
              <button type="button" className="ds-btn ds-btn-accent ds-btn-sm" onClick={() => stopNarration()} aria-label="Stop narration">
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
              className="ds-icon-btn ds-mobile-only"
              onClick={onOpenSettings}
              aria-label="Open Settings"
            >
              <Icon name="settings" size={18} />
            </button>
          </div>
        </header>

        <main className="ds-main-content">{children}</main>
      </div>

      <nav className="ds-mobile-nav no-print" aria-label="Mobile navigation">
        {NAV_ITEMS.filter((i) => !i.desktopOnly).map((item) => {
          const active = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`ds-mobile-tab ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => onGo(item.id)}
            >
              <Icon name={item.icon} size={20} />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
