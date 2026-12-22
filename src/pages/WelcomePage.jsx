import { useEffect } from 'react';
import { MODULE_META } from '../data/moduleMeta';
import { SceneImage } from '../components/SceneImage';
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
    <section className="welcome-shell" aria-label="Vocabulary Explorer Welcome">
      <div className="welcome-split-card">
        <div className="welcome-split-left">
          <span className="eyebrow" style={{ background: '#fef3c7', color: '#b45309', alignSelf: 'flex-start' }}>
            ✨ Primary 3 · Word Adventure
          </span>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 38px)', lineHeight: 1.15, margin: 0, color: '#0c4a6e' }}>
            Learn Words by Playing!
          </h1>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: '#334155', margin: 0, fontWeight: 700 }}>
            Join Pip the Owl on 12 short story adventures. Tap pictures, snap word blocks, and collect stars!
          </p>

          <div className="kid-feature-pills">
            <span className="kid-feature-pill">📖 12 Fun Stories</span>
            <span className="kid-feature-pill">🧩 Block Puzzles</span>
            <span className="kid-feature-pill">🔊 Real Voice</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 6 }}>
            <button type="button" className="cta-purple" onClick={onStart} style={{ margin: 0 }}>
              <span>▶ {hasSavedProgress ? 'Continue Adventure' : 'Start Adventure'} →</span>
            </button>

            <button type="button" className="btn btn-outline btn-sm" onClick={onReset}>
              <span>↻ Start Fresh</span>
            </button>
          </div>
        </div>

        <div className="welcome-split-right">
          <div style={{ borderRadius: 20, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.8)', boxShadow: '0 10px 28px rgba(12, 74, 110, 0.25)' }}>
            <SceneImage
              src="./assets/hero-writing.jpg"
              alt="Primary 3 student and Pip the Owl with storybooks and word blocks"
            />
          </div>

          <div style={{ background: 'rgba(255,255,255,0.95)', borderRadius: 18, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <PipOwl size={50} />
            <div style={{ flex: 1 }}>
              <p style={{ margin: '0 0 6px', fontSize: 13.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                “{MODULE_META.tagline}”
              </p>
              <AudioButton
                audioId="welcome-pip"
                text={MODULE_META.tagline}
                soundEnabled={soundEnabled}
                compact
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
