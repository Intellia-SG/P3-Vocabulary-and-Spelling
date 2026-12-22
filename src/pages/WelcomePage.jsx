import { useEffect } from 'react';
import { MODULE_META } from '../data/moduleMeta';
import { SceneImage } from '../components/SceneImage';
import { PipOwl } from '../components/PipOwl';
import { AudioButton } from '../components/AudioButton';
import { Icon } from '../components/Icons';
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
      <div className="welcome-banner">
        <div className="banner-eyebrow">
          <Icon name="spark" size={14} />
          <span>{MODULE_META.heroEyebrow}</span>
        </div>
        <h1>{MODULE_META.title}</h1>
      </div>

      <div className="welcome-body">
        <div className="rainbow-frame">
          <SceneImage
            src="./assets/hero-writing.jpg"
            alt="Three Primary 2 students happily writing stories together at a sunlit library table"
          />
        </div>

        <button type="button" className="cta-purple" onClick={onStart}>
          <span>▶ {hasSavedProgress ? 'Continue Learning' : 'Start Learning'} →</span>
        </button>

        <div className="pip-banner">
          <div className="pip-left">
            <PipOwl size={60} />
            <div>
              <p className="pip-quote">“{MODULE_META.tagline}”</p>
              <AudioButton
                audioId="welcome-pip"
                text={MODULE_META.tagline}
                soundEnabled={soundEnabled}
                label="Listen to Pip"
                stopLabel="Stop Pip"
              />
            </div>
          </div>

          <button type="button" className="btn btn-outline btn-sm" onClick={onReset}>
            <Icon name="retry" size={16} />
            <span>Reset Progress</span>
          </button>
        </div>
      </div>
    </section>
  );
}
