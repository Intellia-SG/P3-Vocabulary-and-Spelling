import { useEffect } from 'react';
import { CORE_TOPICS } from '../data/moduleMeta';
import { MasteryBadge } from '../components/MasteryBadge';
import { AudioButton } from '../components/AudioButton';
import { Icon } from '../components/Icons';
import { playAudioById } from '../utils/sound';

export function FinishPage({ soundEnabled, bestScore, lastScore, onPlayAgain }) {
  useEffect(() => {
    if (soundEnabled) {
      playAudioById('module-completed', 'Vocabulary Explorer complete! Well done!', soundEnabled);
    }
  }, [soundEnabled]);

  return (
    <>
      <section className="panel-card no-print" aria-label="Completion badge">
        <div className="completion-wrap">
          <MasteryBadge size={136} />
          <span className="eyebrow is-purple">Badge Earned</span>
          <h1 className="screen-title" style={{ textAlign: 'center' }}>Vocabulary Explorer Complete!</h1>
          <p style={{ maxWidth: 560, color: 'var(--text-muted)', textAlign: 'center' }}>
            You completed all 12 Primary 3 English vocabulary and spelling lessons (V-01 to V-12), interactive word-puzzle simulations, practice sets, tile challenge, and exam.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, maxWidth: 720 }}>
            {CORE_TOPICS.map((t) => (
              <span key={t.id} className="eyebrow is-teal" style={{ margin: 0 }}>
                ✓ {t.code} · {t.title}
              </span>
            ))}
          </div>
          <p className="small-label">
            Latest exam: {lastScore !== null ? `${lastScore} / 12` : 'Done'}
            {bestScore !== null ? ` · Best score: ${bestScore} / 12` : ''}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <AudioButton
              audioId="module-completed"
              text="Vocabulary Explorer complete! Well done!"
              soundEnabled={soundEnabled}
              label="Replay Message"
              stopLabel="Stop Audio"
            />
            <button type="button" className="btn btn-outline" onClick={() => window.print()}>
              <Icon name="print" size={18} />
              <span>Print Certificate</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onPlayAgain}>
              <Icon name="retry" size={18} />
              <span>Start Fresh</span>
            </button>
          </div>
        </div>
      </section>

      <div className="certificate-sheet" aria-hidden="true">
        <MasteryBadge size={118} />
        <h1 style={{ fontFamily: 'Nunito, sans-serif', color: '#4C1D95', fontSize: 32, marginTop: 12 }}>
          Vocabulary Explorer Certificate
        </h1>
        <p style={{ fontSize: 18 }}>Awarded to</p>
        <div className="certificate-line" />
        <p style={{ fontSize: 14, color: '#64748B' }}>(Write your name here)</p>
        <p style={{ fontSize: 17, marginTop: 18 }}>
          for completing all <strong>12 English Vocabulary &amp; Spelling Lessons (V-01 to V-12)</strong> and the Intellia360 Module B Exam.
        </p>
      </div>
    </>
  );
}
