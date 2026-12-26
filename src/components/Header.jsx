import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { AnimeActor } from './AnimeActors';
import { stopNarration, subscribeAudioState } from '../utils/sound';

export function Header({ stage, hero = 'leo', xp = 0, soundEnabled, onToggleSound, onHome, onGo }) {
  const [audio, setAudio] = useState({ playing: false, url: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  const heroName = hero === 'mei' ? 'Mei' : 'Leo';
  const level = xp >= 300 ? 'Lv. 3 Word Hero' : xp >= 100 ? 'Lv. 2 Word Scout' : 'Lv. 1 Rookie';

  return (
    <header className="pov-hud">
      <div className="pov-hud-inner">
        <button type="button" className="pov-player-card" onClick={onHome} aria-label="Return to Hero Gate">
          <span className="pov-player-avatar" aria-hidden="true">
            <AnimeActor character={hero} mood="normal" size={34} />
          </span>
          <span>
            <strong className="pov-player-name">{heroName} · Word Town</strong>
            <span className="pov-player-level">{level}</span>
          </span>
        </button>

        <nav className="pov-hud-nav" aria-label="Game Navigation">
          <button type="button" className={`pov-hud-btn ${stage === 'lessons' ? 'is-active' : ''}`} onClick={() => onGo('lessons')}>
            🗺️ <span className="hide-xs">Town Map</span>
          </button>
          <button type="button" className={`pov-hud-btn ${stage === 'practice' ? 'is-active' : ''}`} onClick={() => onGo('practice')}>
            🎯 <span className="hide-xs">Training</span>
          </button>
          <button type="button" className={`pov-hud-btn ${stage === 'challenge' ? 'is-active' : ''}`} onClick={() => onGo('challenge')}>
            🎮 <span className="hide-xs">Arcade</span>
          </button>
          <button type="button" className={`pov-hud-btn ${stage === 'quiz' || stage === 'results' ? 'is-active' : ''}`} onClick={() => onGo('quiz')}>
            🏆 <span className="hide-xs">Boss Quiz</span>
          </button>

          <span className="pov-stars-badge" title="Stars earned">⭐ {xp}</span>

          {audio.playing ? (
            <button type="button" className="pov-hud-btn is-stop" onClick={() => stopNarration()}>
              <Icon name="stop" size={14} />
              <span className="hide-xs">Stop</span>
            </button>
          ) : null}

          <button
            type="button"
            className={`pov-hud-btn ${soundEnabled ? 'is-active' : ''}`}
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          >
            <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
          </button>
        </nav>
      </div>
    </header>
  );
}
