import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { stopNarration, subscribeAudioState } from '../utils/sound';

export function Header({ stage, xp = 0, soundEnabled, onToggleSound, onHome, onGo }) {
  const [audio, setAudio] = useState({ playing: false, url: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  return (
    <header className="theater-header">
      <div className="theater-header-inner">
        <button type="button" className="theater-brand" onClick={onHome} aria-label="Return to Home">
          <span className="theater-brand-icon" aria-hidden="true">🦉</span>
          <span>
            <strong className="theater-brand-title">Word Theater</strong>
            <span className="theater-brand-sub">Primary 3 · Vocabulary</span>
          </span>
        </button>

        <nav className="theater-nav" aria-label="Main navigation">
          <button type="button" className={`theater-nav-btn ${stage === 'lessons' ? 'is-active' : ''}`} onClick={() => onGo('lessons')}>
            🗺️ <span className="hide-xs">Chapters</span>
          </button>
          <button type="button" className={`theater-nav-btn ${stage === 'practice' ? 'is-active' : ''}`} onClick={() => onGo('practice')}>
            🎯 <span className="hide-xs">Practice</span>
          </button>
          <button type="button" className={`theater-nav-btn ${stage === 'challenge' ? 'is-active' : ''}`} onClick={() => onGo('challenge')}>
            🎮 <span className="hide-xs">Games</span>
          </button>
          <button type="button" className={`theater-nav-btn ${stage === 'quiz' || stage === 'results' ? 'is-active' : ''}`} onClick={() => onGo('quiz')}>
            🏆 <span className="hide-xs">Quiz</span>
          </button>

          <span className="theater-stars-pill" title="Stars earned">⭐ {xp}</span>

          {audio.playing ? (
            <button type="button" className="theater-nav-btn is-stop" onClick={() => stopNarration()}>
              <Icon name="stop" size={14} />
              <span className="hide-xs">Stop</span>
            </button>
          ) : null}

          <button
            type="button"
            className={`theater-nav-btn ${soundEnabled ? 'is-sound-on' : ''}`}
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          >
            <Icon name={soundEnabled ? 'soundOn' : 'soundOff'} size={16} />
          </button>
        </nav>
      </div>
    </header>
  );
}
