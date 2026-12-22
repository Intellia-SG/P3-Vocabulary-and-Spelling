import { useEffect, useState } from 'react';
import { MODULE_META } from '../data/moduleMeta';
import { Icon } from './Icons';
import { IntelliaLogo } from './IntelliaLogo';
import { stopNarration, subscribeAudioState } from '../utils/sound';

export function Header({ stage, xp = 0, soundEnabled, onToggleSound, onBack, onHome, onGo }) {
  const [audio, setAudio] = useState({ playing: false, url: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  const isWelcome = stage === 'welcome';

  return (
    <header className="app-header">
      <div className="header-inner">
        <button type="button" className="brand-mark" onClick={onHome} aria-label="Return to Home">
          <IntelliaLogo height={40} />
          <span style={{ borderLeft: '1.5px solid #e2e0f0', paddingLeft: 10 }}>
            <div className="brand-title">English</div>
            <div className="brand-sub">{MODULE_META.eyebrow}</div>
          </span>
        </button>

        <nav className="header-nav" aria-label="Main navigation">
          {!isWelcome ? (
            <button type="button" className="nav-pill" onClick={onBack}>
              <Icon name="back" size={16} />
              <span className="hide-xs">Back</span>
            </button>
          ) : null}

          <button type="button" className={`nav-pill ${stage === 'welcome' ? 'is-active' : ''}`} onClick={onHome}>
            <Icon name="home" size={16} />
            <span className="hide-xs">Home</span>
          </button>

          <button type="button" className={`nav-pill ${stage === 'lessons' ? 'is-active' : ''}`} onClick={() => onGo('lessons')}>
            <Icon name="book" size={16} />
            <span className="hide-xs">Adventure Map</span>
          </button>

          <button type="button" className={`nav-pill ${stage === 'practice' ? 'is-active' : ''}`} onClick={() => onGo('practice')}>
            <Icon name="compass" size={16} />
            <span className="hide-xs">Practice</span>
          </button>

          <button type="button" className={`nav-pill ${stage === 'challenge' ? 'is-active' : ''}`} onClick={() => onGo('challenge')}>
            <Icon name="spark" size={16} />
            <span className="hide-xs">Word Games</span>
          </button>

          <button type="button" className={`nav-pill ${stage === 'quiz' || stage === 'results' ? 'is-active' : ''}`} onClick={() => onGo('quiz')}>
            <Icon name="check" size={16} />
            <span className="hide-xs">Big Quiz</span>
          </button>

          <span className="count-pill" style={{ padding: '6px 12px', fontSize: 13, background: '#fef3c7', color: '#b45309', border: '1.5px solid #fde68a' }} title="Earn stars by completing stories, games & quizzes!">
            ⭐ {xp} Stars
          </span>

          {audio.playing ? (
            <button type="button" className="nav-pill is-stop" onClick={() => stopNarration()}>
              <Icon name="stop" size={14} />
              <span className="hide-xs">Stop</span>
            </button>
          ) : null}

          <button type="button" className="nav-pill" onClick={onToggleSound} aria-pressed={soundEnabled}>
            <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
            <span className="hide-xs">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
