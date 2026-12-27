import { useEffect } from 'react';
import { CORE_TOPICS } from '../data/moduleMeta';
import { MasteryBadge } from '../components/MasteryBadge';
import { AudioControl } from '../components/ui/AudioControl';
import { Icon } from '../components/Icons';
import { playAudioById, stopNarration } from '../utils/sound';

export function FinishPage({
  soundEnabled,
  completedLessons = [],
  solvedPracticeCount = 0,
  totalPracticeCount = 60,
  bestScore = null,
  lastScore = null,
  challengeProgress = {},
  wordBookBookmarksCount = 0,
  onOpenLessons,
  onPlayAgain,
}) {
  const lessonsDone = completedLessons.length;
  const totalLessons = CORE_TOPICS.length;
  const hasExam = bestScore !== null || lastScore !== null;
  const isModuleComplete = lessonsDone >= totalLessons && hasExam;
  const gamesDone = [challengeProgress.builderDone, challengeProgress.scrambleDone, challengeProgress.matchDone].filter(Boolean).length;

  useEffect(() => {
    if (isModuleComplete && soundEnabled) {
      playAudioById('module-completed', 'Vocabulary Explorer complete! Well done!', soundEnabled);
    }
    return () => stopNarration();
  }, [isModuleComplete, soundEnabled]);

  return (
    <>
      <section className="panel-card v2-cert-card no-print" aria-label={isModuleComplete ? 'Completion certificate' : 'Progress summary'}>
        <div className="completion-wrap">
          <MasteryBadge size={136} label={isModuleComplete ? 'COMPLETE' : `${lessonsDone}/${totalLessons}`} />
          <span className={`eyebrow ${isModuleComplete ? 'is-teal' : 'is-blue'}`}>
            {isModuleComplete ? 'Certificate Earned' : 'In Progress'}
          </span>
          <h1 className="screen-title" style={{ textAlign: 'center' }}>
            {isModuleComplete ? 'Module Complete!' : `${lessonsDone} of ${totalLessons} Lessons Completed`}
          </h1>
          <p style={{ maxWidth: 560, color: 'var(--text-body)', textAlign: 'center' }}>
            {isModuleComplete
              ? 'You completed all 12 Primary 3 English vocabulary and spelling lessons (V-01 to V-12) and submitted the Module B assessment.'
              : 'Your real progress is tracked below. Finish all 12 six-phase lessons and take the assessment to unlock your printable completion certificate.'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, maxWidth: 760 }}>
            {CORE_TOPICS.map((t) => {
              const done = completedLessons.includes(t.id);
              return (
                <span key={t.id} className={`eyebrow ${done ? 'is-teal' : 'is-slate'}`} style={{ margin: 0 }}>
                  {done ? '✓' : '○'} {t.code} · {t.title}
                </span>
              );
            })}
          </div>

          <p className="small-label" style={{ textAlign: 'center' }}>
            Lessons: {lessonsDone} / {totalLessons}
            {' · '}Practice: {solvedPracticeCount} / {totalPracticeCount}
            {' · '}Word Games: {gamesDone} / 3
            {' · '}Word Book Saves: {wordBookBookmarksCount}
            {' · '}Assessment: {hasExam ? `Best ${bestScore ?? lastScore} / 12` : 'Not taken yet'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            {isModuleComplete ? (
              <>
                <AudioControl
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
              </>
            ) : (
              <button type="button" className="btn btn-primary" onClick={onOpenLessons}>
                <Icon name="book" size={18} />
                <span>Continue Lessons</span>
              </button>
            )}
            <button type="button" className="btn btn-outline" onClick={onPlayAgain}>
              <Icon name="retry" size={18} />
              <span>Start Fresh</span>
            </button>
          </div>
        </div>
      </section>

      {isModuleComplete ? (
        <div className="certificate-sheet" aria-hidden="true">
          <MasteryBadge size={118} label="COMPLETE" />
          <h1 style={{ fontFamily: 'var(--font-display)', color: '#231b45', fontSize: 32, marginTop: 12 }}>
            Intellia Primary 3 Certificate
          </h1>
          <p style={{ fontSize: 18 }}>Awarded to</p>
          <div className="certificate-line" />
          <p style={{ fontSize: 14, color: '#475569' }}>(Write your name here)</p>
          <p style={{ fontSize: 17, marginTop: 18 }}>
            for completing all <strong>12 English Vocabulary &amp; Spelling Lessons (V-01 to V-12)</strong> and the Module B Assessment (Best score: {bestScore ?? lastScore} / 12).
          </p>
        </div>
      ) : null}
    </>
  );
}
