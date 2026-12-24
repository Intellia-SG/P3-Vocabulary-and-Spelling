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
    <section className="theater-welcome" aria-label="Word Theater Welcome">
      <div className="theater-stage-card">
        <div className="theater-curtain-top">
          <span>🎬 Primary 3 · Animated Word Theater</span>
        </div>

        <div className="theater-welcome-body">
          <div className="theater-owl-hero">
            <PipOwl size={88} />
          </div>

          <h1 className="theater-hero-title">Watch, Play &amp; Learn Words!</h1>
          <p className="theater-hero-sub">
            12 animated mini-shows with Pip the Owl — watch the cartoon, snap word blocks, and win stars!
          </p>

          <div className="theater-cta-row">
            <button type="button" className="theater-big-btn is-primary" onClick={onStart}>
              ▶ {hasSavedProgress ? 'Continue Show' : 'Start Chapter 1'} →
            </button>
            <button type="button" className="theater-big-btn is-ghost" onClick={onReset}>
              ↻ Reset Stars
            </button>
          </div>

          <div className="theater-subtitle-bar">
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
      </div>
    </section>
  );
}
