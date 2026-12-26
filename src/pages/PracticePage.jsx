import { useEffect, useMemo, useState } from 'react';
import { CARD_THEMES } from '../data/moduleMeta';
import { PRACTICE_WORLDS } from '../data/practiceData';
import { Icon } from '../components/Icons';
import { AudioButton } from '../components/AudioButton';
import { buildShuffledOptionsMap, checkAnswer } from '../utils/quizLogic';
import { playAudioById, playSound, stopNarration } from '../utils/sound';

const LETTERS = ['A', 'B', 'C', 'D'];

function renderUnderlineMarkup(text) {
  if (!text.includes('*')) return text;
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
      <u key={idx} style={{ textDecorationThickness: '2.5px', textUnderlineOffset: '3px', fontWeight: 800 }}>
        {part.slice(1, -1)}
      </u>
    ) : (
      part
    )
  );
}

function renderStemWithBlank(questionText, previewWord, status) {
  if (!questionText.includes('___')) return renderUnderlineMarkup(questionText);
  const parts = questionText.split('___');
  const cls = status === 'correct' ? 'exam-blank is-correct' : status === 'retry' ? 'exam-blank is-retry' : 'exam-blank';
  return (
    <>
      {renderUnderlineMarkup(parts[0])}
      <span className={cls}>{previewWord || '_____'}</span>
      {renderUnderlineMarkup(parts.slice(1).join('___'))}
    </>
  );
}

export function PracticePage({
  soundEnabled,
  solvedPracticeIds = [],
  practiceProgress = { firstAttemptCorrect: [], attemptedIds: [] },
  onPracticeAttempt,
  onOpenRevision,
  onOpenChallenge,
  onOpenQuiz,
}) {
  const [activeWorldId, setActiveWorldId] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const world = useMemo(() => PRACTICE_WORLDS.find((w) => w.id === activeWorldId) || null, [activeWorldId]);
  const shuffledMap = useMemo(() => (world ? buildShuffledOptionsMap(world.questions) : {}), [world]);
  const item = world ? world.questions[questionIndex] : null;
  const options = useMemo(() => (item ? shuffledMap[item.id] || item.options : []), [item, shuffledMap]);

  useEffect(() => {
    setSelected(null);
    setFeedback(null);
    setShowHint(false);
    if (world && item && soundEnabled) {
      playAudioById(`${item.id}-q`, item.question, true);
    }
    return () => stopNarration();
  }, [activeWorldId, questionIndex, soundEnabled]);

  useEffect(() => {
    if (!world || !item) return undefined;
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (['1', '2', '3'].includes(k) && options[Number(k) - 1]) {
        handlePick(options[Number(k) - 1]);
      } else if (['a', 'b', 'c'].includes(k)) {
        const idx = k.charCodeAt(0) - 97;
        if (options[idx]) handlePick(options[idx]);
      } else if (e.key === 'ArrowRight' && questionIndex < world.questions.length - 1) {
        moveQ(questionIndex + 1);
      } else if (e.key === 'ArrowLeft' && questionIndex > 0) {
        moveQ(questionIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [world, item, options, questionIndex, soundEnabled]);

  const openWorld = (w) => {
    stopNarration();
    playSound('tap', soundEnabled);
    setActiveWorldId(w.id);
    setQuestionIndex(0);
  };

  const moveQ = (idx) => {
    stopNarration();
    setQuestionIndex(idx);
  };

  const handlePick = (opt) => {
    stopNarration();
    setSelected(opt);
    const ok = checkAnswer(item, opt);
    onPracticeAttempt?.(item, ok, opt);
    if (ok) {
      playSound('correct', soundEnabled);
      setFeedback({ state: 'correct', title: 'Correct Answer', message: item.explanation });
      playAudioById(`${item.id}-e`, item.explanation, soundEnabled);
    } else {
      playSound('retry', soundEnabled);
      setFeedback({
        state: 'retry',
        title: 'Not Quite Right',
        message: `"${opt}" does not fit best here. Clue: ${item.hint}`,
      });
      playAudioById('feedback-incorrect', 'Not quite right.', soundEnabled);
    }
  };

  if (!world) {
    const completedSets = PRACTICE_WORLDS.filter((w) =>
      w.questions.every((q) => solvedPracticeIds.includes(q.id))
    ).length;
    const totalItems = PRACTICE_WORLDS.reduce((sum, w) => sum + w.questions.length, 0);
    const totalPct = totalItems > 0 ? Math.round((solvedPracticeIds.length / totalItems) * 100) : 0;
    const attemptedCount = practiceProgress.attemptedIds?.length || 0;
    const firstTryPct =
      attemptedCount > 0 ? Math.round(((practiceProgress.firstAttemptCorrect?.length || 0) / attemptedCount) * 100) : null;

    return (
      <section aria-label="Practice Sets" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div className="v2-page-hero is-teal">
          <div style={{ flex: '1 1 360px' }}>
            <span className="ds-badge">12 Guided Question Sets · {solvedPracticeIds.length} / {totalItems} Solved</span>
            <h1>Practice Sets</h1>
            <p>Reinforce every vocabulary and spelling skill with hints, ElevenLabs audio playback, and instant explanations.</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="v2-btn v2-btn-glass v2-btn-sm" onClick={onOpenRevision}>
              <Icon name="bookmark" size={16} />
              <span>Word Book</span>
            </button>
            <button type="button" className="v2-btn v2-btn-glass v2-btn-sm" onClick={onOpenChallenge}>
              <Icon name="spark" size={16} />
              <span>Word Games</span>
            </button>
            <button type="button" className="v2-btn v2-btn-amber v2-btn-sm" onClick={onOpenQuiz}>
              <Icon name="check" size={16} />
              <span>Assessment</span>
            </button>
          </div>
        </div>

        <div className="summary-strip">
          <div className="summary-metric">
            <div className="summary-metric-val">{PRACTICE_WORLDS.length}</div>
            <div className="summary-metric-label">Practice Sets</div>
          </div>
          <div className="summary-metric">
            <div className="summary-metric-val">{solvedPracticeIds.length} / {totalItems}</div>
            <div className="summary-metric-label">Questions Solved</div>
          </div>
          <div className="summary-metric">
            <div className="summary-metric-val">{completedSets} / {PRACTICE_WORLDS.length}</div>
            <div className="summary-metric-label">Sets Completed</div>
          </div>
          <div className="summary-metric">
            <div className="summary-metric-val">{firstTryPct !== null ? `${firstTryPct}%` : `${totalPct}%`}</div>
            <div className="summary-metric-label">
              {firstTryPct !== null ? 'First-Attempt Accuracy' : 'Practice Completion'}
            </div>
          </div>
        </div>

        <div className="practice-set-grid">
          {PRACTICE_WORLDS.map((w, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const solved = w.questions.filter((q) => solvedPracticeIds.includes(q.id)).length;
            const totalW = w.questions.length;
            const complete = solved === totalW;
            return (
              <article
                key={w.id}
                className="practice-set-card"
                style={{ '--set-color': complete ? '#15803d' : theme.accent, '--set-grad': complete ? 'linear-gradient(160deg,#15803d,#22c55e)' : theme.badge }}
              >
                <button
                  type="button"
                  className="practice-set-rail"
                  style={{ border: 'none', cursor: 'pointer' }}
                  onClick={() => openWorld(w)}
                  aria-label={`Open Set ${w.number}: ${w.title}`}
                >
                  <span className="practice-set-cap">Set</span>
                  <span className="practice-set-num">{String(w.number).padStart(2, '0')}</span>
                  {complete ? <span style={{ fontSize: 12 }}>✓ Done</span> : <span className="practice-set-cap">{totalW} Qs</span>}
                </button>

                <div className="practice-set-content">
                  <div className="practice-set-head">
                    <button
                      type="button"
                      className="practice-set-title"
                      style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer' }}
                      onClick={() => openWorld(w)}
                    >
                      {w.title}
                    </button>
                    <span className="exam-tag is-slate" style={{ fontSize: 11 }}>{w.phase}</span>
                  </div>
                  <p className="practice-set-desc">{w.subtitle}</p>
                  <div className="practice-set-foot">
                    <div className="practice-mini-track">
                      <div className="practice-mini-fill" style={{ width: `${(solved / totalW) * 100}%` }} />
                    </div>
                    <AudioButton
                      audioId={`world-${w.id}-intro`}
                      text={`${w.title}. ${w.subtitle}`}
                      soundEnabled={soundEnabled}
                      compact
                      label={`Listen to Set ${w.number}: ${w.title}`}
                    />
                    <button
                      type="button"
                      className="explorer-open-btn"
                      style={{ color: complete ? '#15803d' : theme.accent }}
                      onClick={() => openWorld(w)}
                    >
                      {solved}/{totalW} →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  const worldSolved = world.questions.filter((q) => solvedPracticeIds.includes(q.id)).length;
  const worldComplete = worldSolved === world.questions.length;
  const worldFirstTryCount = world.questions.filter((q) =>
    practiceProgress.firstAttemptCorrect?.includes(q.id)
  ).length;
  const levelLabel = item.level === 'warm-up' ? 'Warm-up' : item.level === 'core' ? 'Core' : 'Challenge';
  const levelCls = item.level === 'tricky' ? 'is-amber' : item.level === 'core' ? '' : 'is-teal';
  const progressPct = Math.round(((questionIndex + 1) / world.questions.length) * 100);

  return (
    <section aria-label={`Practice Set ${world.number}: ${world.title}`}>
      <div className="page-toolbar" style={{ marginBottom: 14 }}>
        <div className="page-title-row">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { stopNarration(); setActiveWorldId(null); }}>
            <Icon name="back" size={16} />
            <span>All Sets</span>
          </button>
          <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: 19, color: 'var(--text)' }}>
            Set {String(world.number).padStart(2, '0')} · {world.title}
          </span>
        </div>
        <AudioButton audioId={`world-${world.id}-intro`} text={`${world.title}. ${world.subtitle}`} soundEnabled={soundEnabled} label="Set Intro" stopLabel="Stop" />
      </div>

      <div className="exam-shell">
        <div className="exam-sheet">
          <div className="exam-sheet-head">
            <div className="exam-sheet-meta">
              <span className="exam-tag is-slate">Question {questionIndex + 1} of {world.questions.length}</span>
              <span className={`exam-tag ${levelCls}`}>{levelLabel}</span>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <AudioButton audioId={`${item.id}-q`} text={item.question} soundEnabled={soundEnabled} label="Listen" stopLabel="Stop" />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  const next = !showHint;
                  setShowHint(next);
                  if (next) playAudioById(`${item.id}-h`, item.hint, soundEnabled);
                  else stopNarration();
                }}
              >
                <Icon name="hint" size={15} />
                <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
              </button>
            </div>
          </div>

          <div className="exam-progress-bar">
            <div className="exam-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="exam-sheet-body">
            <div className="exam-q-index">
              <span>Choose the best answer</span>
              <span className="kbd-hint">Keys <span className="kbd-key">A</span><span className="kbd-key">B</span><span className="kbd-key">C</span> · <span className="kbd-key">←</span><span className="kbd-key">→</span></span>
            </div>

            <div className="exam-stem">
              {renderStemWithBlank(item.question, selected, feedback?.state)}
            </div>

            <div className="choice-list" role="radiogroup" aria-label={item.question}>
              {options.map((opt, idx) => {
                const picked = selected === opt;
                const ok = picked && feedback?.state === 'correct';
                const bad = picked && feedback?.state === 'retry';
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={picked}
                    className={`choice-row ${ok ? 'is-correct' : bad ? 'is-retry' : picked ? 'is-selected' : ''}`}
                    onClick={() => handlePick(opt)}
                  >
                    <span className="choice-key">{LETTERS[idx]}</span>
                    <span>{opt}</span>
                    {ok ? <span className="choice-status" style={{ color: '#15803d' }}><Icon name="check" size={16} /> Correct</span> : null}
                    {bad ? <span className="choice-status" style={{ color: '#b45309' }}><Icon name="retry" size={16} /> Retry</span> : null}
                  </button>
                );
              })}
            </div>

            {showHint ? (
              <div className="exam-callout is-hint" role="note">
                <Icon name="hint" size={20} />
                <div style={{ flex: 1 }}>
                  <div className="exam-callout-title">Hint</div>
                  <div>{item.hint}</div>
                </div>
                <AudioButton audioId={`${item.id}-h`} text={item.hint} soundEnabled={soundEnabled} compact label="Listen to hint" />
              </div>
            ) : null}

            {feedback ? (
              <div className={`exam-callout ${feedback.state === 'correct' ? 'is-correct' : 'is-retry'}`} aria-live="polite">
                <Icon name={feedback.state === 'correct' ? 'check' : 'retry'} size={20} />
                <div style={{ flex: 1 }}>
                  <div className="exam-callout-title">{feedback.title}</div>
                  <div>{feedback.message}</div>
                </div>
                {feedback.state === 'correct' ? (
                  <AudioButton audioId={`${item.id}-e`} text={item.explanation} soundEnabled={soundEnabled} compact label="Replay explanation" />
                ) : null}
              </div>
            ) : null}

            {worldComplete && questionIndex === world.questions.length - 1 ? (
              <div className="exam-callout is-correct" style={{ marginTop: 14 }}>
                <Icon name="check" size={20} />
                <div style={{ flex: 1 }}>
                  <div className="exam-callout-title">Set {world.number} Completed!</div>
                  <div>
                    All {world.questions.length} questions solved ({worldFirstTryCount}/{world.questions.length} accurate on your first try).
                  </div>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={onOpenRevision}>
                  Review Mistakes
                </button>
              </div>
            ) : null}
          </div>

          <div className="exam-sheet-foot">
            <button type="button" className="btn btn-outline btn-sm" disabled={questionIndex === 0} onClick={() => moveQ(questionIndex - 1)}>
              <Icon name="back" size={16} />
              <span>Previous</span>
            </button>

            {questionIndex < world.questions.length - 1 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => moveQ(questionIndex + 1)}>
                <span>Next Question</span>
                <Icon name="next" size={16} />
              </button>
            ) : world.number < PRACTICE_WORLDS.length ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openWorld(PRACTICE_WORLDS[world.number])}>
                <span>Next Set ({String(world.number + 1).padStart(2, '0')})</span>
                <Icon name="next" size={16} />
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenQuiz}>
                <span>Go to Assessment</span>
                <Icon name="next" size={16} />
              </button>
            )}
          </div>
        </div>

        <aside className="exam-sidebar" aria-label="Set progress navigator">
          <div className="sidebar-title">
            <span>Question Navigator</span>
            <span className="exam-tag is-teal">{worldSolved}/{world.questions.length}</span>
          </div>

          <div className="palette-grid">
            {world.questions.map((q, idx) => {
              const isSolved = solvedPracticeIds.includes(q.id);
              const isCurrent = idx === questionIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`palette-btn ${isCurrent ? 'is-current' : isSolved ? 'is-solved' : ''}`}
                  onClick={() => moveQ(idx)}
                  aria-label={`Question ${idx + 1}${isSolved ? ' solved' : ''}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="palette-legend">
            <div className="legend-item"><span className="legend-dot" style={{ background: '#5b49db' }} /> Current</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#0f766e' }} /> Solved</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#ffffff', border: '1.5px solid #d0c8eb' }} /> Remaining</div>
          </div>

          <div className="sidebar-stats">
            <div className="sidebar-stat-row"><span>Set Score</span><span>{worldSolved} / {world.questions.length}</span></div>
            <div className="sidebar-stat-row"><span>First-Try Right</span><span>{worldFirstTryCount} / {world.questions.length}</span></div>
            <div className="sidebar-stat-row"><span>All Sets</span><span>{solvedPracticeIds.length} / {PRACTICE_WORLDS.reduce((s, w) => s + w.questions.length, 0)}</span></div>
          </div>

          <button type="button" className="btn btn-secondary" style={{ width: '100%' }} onClick={onOpenQuiz}>
            <span>Take Assessment</span>
            <Icon name="next" size={16} />
          </button>
        </aside>
      </div>
    </section>
  );
}
