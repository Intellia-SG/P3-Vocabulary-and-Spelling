import { useEffect } from 'react';
import { MODULE_META } from '../data/moduleMeta';
import { PipOwl } from '../components/PipOwl';
import { AudioButton } from '../components/AudioButton';
import { playAudioById, stopNarration } from '../utils/sound';

export function WelcomePage({ soundEnabled, hasSavedProgress, onStart, onReset }) {
  useEffect(() => {
    if (soundEnabled) {
      playAudioById('welcome-pip', MODULE_META.tagline, true);
    }
    return () => stopNarration();
  }, [soundEnabled]);

  return (
    <section className="island-welcome" aria-label="Word Island Welcome">
      <div className="island-hero-banner">
        <div className="island-cloud is-1" aria-hidden="true">☁️</div>
        <div className="island-cloud is-2" aria-hidden="true">☁️</div>

        <div className="island-hero-content">
          <div className="theater-owl-hero" style={{ background: '#ffffff', borderColor: '#38bdf8' }}>
            <PipOwl size={84} />
          </div>
          <span className="island-badge">🏝️ Primary 3 · Word Treasure Hunt</span>
          <h1 className="island-hero-title">Welcome to Word Island!</h1>
          <p className="island-hero-sub">
            Hop across 12 sunny islands with Pip the Owl, watch word cartoons, and unlock the Treasure Quiz!
          </p>

          <div className="theater-cta-row">
            <button type="button" className="theater-big-btn is-primary" onClick={onStart}>
              🗺️ {hasSavedProgress ? 'Continue Island Map' : 'Open Treasure Map'} →
            </button>
            <button type="button" className="theater-big-btn is-ghost" onClick={onReset}>
              ↻ Reset Map
            </button>
          </div>
        </div>

        <div className="theater-subtitle-bar" style={{ marginTop: 20 }}>
          <p>“{MODULE_META.tagline}”</p>
          <AudioButton
            audioId="welcome-pip"
            text={MODULE_META.tagline}
            soundEnabled={soundEnabled}
            label="Listen to Pip"
            stopLabel="Stop Pip"
          />
        </div>
      </div>
    </section>
  );
}
