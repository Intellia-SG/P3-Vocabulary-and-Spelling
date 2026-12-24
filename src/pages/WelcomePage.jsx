import { useEffect } from 'react';
import { MODULE_META } from '../data/moduleMeta';
import { AnimeActor } from '../components/AnimeActors';
import { AudioButton } from '../components/AudioButton';
import { playAudioById, playSound, stopNarration } from '../utils/sound';

export function WelcomePage({ hero = 'leo', onSelectHero, soundEnabled, hasSavedProgress, onStart, onReset }) {
  useEffect(() => {
    if (soundEnabled) {
      playAudioById('welcome-pip', MODULE_META.tagline, true);
    }
    return () => stopNarration();
  }, [soundEnabled]);

  const pickHero = (h) => {
    playSound('tap', soundEnabled);
    onSelectHero?.(h);
  };

  return (
    <section className="island-welcome" aria-label="Enter Word Town">
      <div className="pov-world-bg">
        <div className="pov-bg-layer" style={{ backgroundImage: "url('./assets/hero-writing.jpg')" }} />
        <div className="pov-bg-scrim" />
        <span className="pov-sparkle s1" aria-hidden="true" />
        <span className="pov-sparkle s2" aria-hidden="true" />
        <span className="pov-sparkle s3" aria-hidden="true" />
        <span className="pov-sparkle s4" aria-hidden="true" />

        <div className="pov-foreground" style={{ textAlign: 'center', justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <span className="pov-npc-tag">📺 Primary 3 · Interactive Cartoon Show</span>
            <h1 style={{ margin: 0, fontSize: 'clamp(28px, 5vw, 42px)', color: '#ffffff', textShadow: '0 4px 16px rgba(15,23,42,0.6)' }}>
              Pip’s Word Cartoon Show!
            </h1>
            <p style={{ margin: 0, maxWidth: 520, color: '#e0f2fe', fontSize: 16, fontWeight: 700, textShadow: '0 2px 8px rgba(15,23,42,0.6)' }}>
              Pick your cartoon character, watch 12 auto-playing animated stories, and solve fun mid-show pop-up games!
            </p>
          </div>

          <div>
            <div style={{ color: '#fde047', fontWeight: 900, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              1. Choose Who You Play As:
            </div>
            <div className="pov-hero-select-grid">
              <button type="button" className={`pov-hero-card ${hero === 'leo' ? 'is-picked' : ''}`} onClick={() => pickHero('leo')}>
                <AnimeActor character="leo" mood={hero === 'leo' ? 'excited' : 'normal'} size={62} />
                <div>
                  <strong style={{ display: 'block', fontSize: 17 }}>Leo</strong>
                  <span style={{ fontSize: 12.5, color: '#475569', fontWeight: 700 }}>Curious Word Detective</span>
                </div>
              </button>

              <button type="button" className={`pov-hero-card ${hero === 'mei' ? 'is-picked' : ''}`} onClick={() => pickHero('mei')}>
                <AnimeActor character="mei" mood={hero === 'mei' ? 'excited' : 'normal'} size={62} />
                <div>
                  <strong style={{ display: 'block', fontSize: 17 }}>Mei</strong>
                  <span style={{ fontSize: 12.5, color: '#475569', fontWeight: 700 }}>Clever Story Explorer</span>
                </div>
              </button>
            </div>
          </div>

          <div className="theater-cta-row">
            <button type="button" className="theater-big-btn is-primary" onClick={onStart}>
              ▶ {hasSavedProgress ? `Continue Watching (${hero === 'mei' ? 'Mei' : 'Leo'})` : `Watch Episodes as ${hero === 'mei' ? 'Mei' : 'Leo'}`} →
            </button>
            <button type="button" className="theater-big-btn is-ghost" onClick={onReset}>
              ↻ Reset Save
            </button>
          </div>

          <div className="pov-dialogue-panel" style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AnimeActor character="pip" mood="idea" size={48} />
                <div>
                  <div className="anime-speaker-tag">🦉 Pip the Owl greets you!</div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#0f172a' }}>“{MODULE_META.tagline}”</p>
                </div>
              </div>
              <AudioButton
                audioId="welcome-pip"
                text={MODULE_META.tagline}
                soundEnabled={soundEnabled}
                label="Listen to Pip"
                stopLabel="Stop Pip"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
