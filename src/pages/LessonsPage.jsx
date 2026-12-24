import { useEffect, useMemo, useState } from 'react';
import { LESSONS } from '../data/lessonsData';
import { CARD_THEMES, CORE_TOPICS } from '../data/moduleMeta';
import { PRACTICE_WORLDS } from '../data/practiceData';
import { VocabLab } from '../labs/VocabLabs';
import { SubtopicVisual } from '../components/SubtopicVisuals';
import { SceneImage } from '../components/SceneImage';
import { AnimatedTopicStage } from '../components/AnimatedTopicStage';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { MasteryBadge } from '../components/MasteryBadge';
import { AudioButton } from '../components/AudioButton';
import { Icon } from '../components/Icons';
import { checkAnswer, shuffleArray } from '../utils/quizLogic';
import { playAudioById, playSound, stopNarration } from '../utils/sound';

const CHAPTER_EMOJIS = {
  'synonyms-antonyms': '⚖️',
  'homophones-confused': '🔊',
  'compound-words': '🧲',
  'prefixes-suffixes': '🚂',
  'word-families-roots': '🌳',
  'contractions-expanded': '⚡',
  'contextual-vocabulary': '🔍',
  'emotions-actions-personalities': '🎭',
  'descriptive-words-expressions': '🎨',
  'commonly-misspelled': '🐀',
  'idioms-expressions': '🍰',
  'everyday-vocabulary': '🚌',
};

function buildLessonPages() {
  return ['story-picture', 'play-try', 'check-summary'];
}

export function LessonsPage({
  soundEnabled,
  selectedLessonIdx,
  onSelectLessonIdx,
  completedLessons,
  solvedPracticeIds,
  onLessonComplete,
  onOpenPractice,
  onOpenChallenge,
  onOpenQuiz,
}) {
  const [lessonPage, setLessonPage] = useState(0);
  const [phaseFilter, setPhaseFilter] = useState('ALL');
  const [checkPicks, setCheckPicks] = useState({});
  const [checkHints, setCheckHints] = useState({});
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const lesson = selectedLessonIdx !== null ? LESSONS[selectedLessonIdx] : null;
  const pageFlow = useMemo(() => buildLessonPages(lesson), [lesson?.id]);
  const totalPages = pageFlow.length;
  const currentView = pageFlow[lessonPage] || pageFlow[0];

  const shuffledChecks = useMemo(() => {
    if (!lesson) return {};
    const m = {};
    for (const q of lesson.quickChecks) {
      m[q.id] = shuffleArray(q.options);
    }
    return m;
  }, [lesson?.id]);

  const sec1 = lesson ? lesson.sections[0] : null;
  const sec2 = lesson ? lesson.sections[1] : null;

  const pageAudio = useMemo(() => {
    if (!lesson) return null;
    if (currentView === 'play-try' && sec1) {
      return {
        id: `lesson-${lesson.id}-sec1`,
        text: `${sec1.title}. ${sec1.points.map((pt) => `${pt.name}. ${pt.desc}`).join(' ')}`,
        label: 'Listen to Rules',
      };
    }
    if (currentView === 'check-summary') {
      return {
        id: `lesson-${lesson.id}-summary`,
        text: lesson.summary.join(' '),
        label: 'Listen to Summary',
      };
    }
    return {
      id: `lesson-${lesson.id}-narration`,
      text: `${lesson.title}. ${lesson.intro} ${lesson.definition}`,
      label: 'Listen to Lesson',
    };
  }, [lesson, currentView, sec1]);

  useEffect(() => {
    stopNarration();
    setLessonPage(0);
    setCheckPicks({});
    setCheckHints({});
    setShowCompleteModal(false);
  }, [selectedLessonIdx]);

  // Auto-play the current lesson page's own narration when sound is enabled by default
  useEffect(() => {
    if (!lesson || !pageAudio || !soundEnabled || showCompleteModal) return undefined;
    playAudioById(pageAudio.id, pageAudio.text, true);
    return () => stopNarration();
  }, [lesson?.id, pageAudio?.id, soundEnabled, showCompleteModal]);

  // === 12 LESSONS CARD GRID VIEW ===
  if (!lesson) {
    return (
      <section aria-label="Word Treasure Island Map">
        <div className="page-toolbar">
          <div className="page-title-row">
            <h1>🏝️ Word Treasure Map</h1>
            <span className="count-pill">{completedLessons.length} / {LESSONS.length} Islands Cleared</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenPractice}>
              <Icon name="compass" size={16} />
              <span>🎯 Practice</span>
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenChallenge}>
              <Icon name="spark" size={16} />
              <span>🎮 Word Games</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenQuiz}>
              <Icon name="check" size={16} />
              <span>🏆 Treasure Quiz</span>
            </button>
          </div>
        </div>

        <div className="lab-pill-row" style={{ marginBottom: 16 }}>
          {[
            { id: 'ALL', label: '🏝️ All 12 Islands' },
            { id: 'Word Meaning', label: '🔍 Word Meaning' },
            { id: 'Word Building', label: '🧱 Word Building' },
            { id: 'Word Choice', label: '🎨 Word Choice' },
            { id: 'Spelling & Usage', label: '🛠️ Spelling & Usage' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`btn btn-sm ${phaseFilter === tab.id ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                playSound('tap', soundEnabled);
                setPhaseFilter(tab.id);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="island-map-canvas">
          <div className="island-path-list">
            {LESSONS.map((l, idx) => {
              const topicMeta = CORE_TOPICS[idx];
              if (phaseFilter !== 'ALL' && topicMeta?.phase !== phaseFilter) return null;
              const theme = CARD_THEMES[idx % CARD_THEMES.length];
              const world = PRACTICE_WORLDS.find((w) => w.topicId === l.id);
              const solvedInWorld = world ? world.questions.filter((q) => solvedPracticeIds.includes(q.id)).length : 0;
              const totalInWorld = world ? world.questions.length : 5;
              const done = completedLessons.includes(l.id);
              const firstUndoneIdx = LESSONS.findIndex((x) => !completedLessons.includes(x.id));
              const isCurrent = idx === (firstUndoneIdx === -1 ? 0 : firstUndoneIdx);
              const emoji = CHAPTER_EMOJIS[l.id] || '✨';
              const alignClass = idx % 3 === 1 ? 'is-right' : idx % 3 === 2 ? 'is-center' : '';

              return (
                <div key={l.id} className={`island-row ${alignClass}`}>
                  <button
                    type="button"
                    className={`island-node ${done ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
                    style={{ '--card-accent': theme.accent }}
                    onClick={() => onSelectLessonIdx(idx)}
                    aria-label={`Open Island ${l.number}: ${l.title}`}
                  >
                    <div className="island-emblem" aria-hidden="true">{emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span style={{ fontSize: 11.5, fontWeight: 900, textTransform: 'uppercase', color: done ? '#059669' : theme.accent }}>
                          {isCurrent ? '🦉 Pip is here · ' : ''}Island {l.number}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 900, color: done ? '#059669' : '#64748b' }}>
                          {done ? '⭐ Cleared' : `🎯 ${solvedInWorld}/${totalInWorld}`}
                        </span>
                      </div>
                      <strong style={{ display: 'block', fontSize: 16.5, color: '#0f172a', marginTop: 2 }}>{l.title}</strong>
                      <span style={{ display: 'block', fontSize: 13, color: '#64748b', fontWeight: 700, marginTop: 2 }}>{l.subtitle}</span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  const nextLesson = selectedLessonIdx < LESSONS.length - 1 ? LESSONS[selectedLessonIdx + 1] : null;

  const handleCheckPick = (q, opt) => {
    stopNarration();
    const ok = checkAnswer(q, opt);
    setCheckPicks((prev) => ({ ...prev, [q.id]: { opt, ok } }));
    playSound(ok ? 'correct' : 'retry', soundEnabled);
    if (ok) {
      playAudioById(`${q.id}-e`, q.explanation, soundEnabled);
    } else {
      playAudioById('feedback-try-again', 'Check the hint and try another answer.', soundEnabled);
    }
  };

  const handleFinishLessonClick = () => {
    stopNarration();
    onLessonComplete(lesson.id);
    playSound('celebrate', soundEnabled);
    playAudioById('section-completed', 'Congratulations! You completed this lesson.', soundEnabled);
    setShowCompleteModal(true);
  };

  const goPage = (p) => {
    stopNarration();
    setLessonPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderIntroHero = () => (
    <div className="lesson-hero-row">
      <div className="lesson-hero-media">
        <InteractiveScene topicId={lesson.id} src={lesson.image} alt={`${lesson.title} interactive scene`} soundEnabled={soundEnabled} />
      </div>
      <div>
        <p style={{ fontSize: 16, margin: '0 0 10px', color: 'var(--text-body)' }}>{lesson.intro}</p>
        <div className="loop-step is-rule" style={{ margin: 0, padding: '12px 15px' }}>
          <div className="loop-header" style={{ marginBottom: 4 }}>
            <span className="step-chip"><Icon name="book" size={14} /> Short Definition</span>
          </div>
          <p style={{ fontSize: 16.5, fontWeight: 800, color: 'var(--text)', margin: 0 }}>{lesson.definition}</p>
        </div>
        <div className="lesson-goals-card">
          <span className="step-chip"><Icon name="check" size={14} /> What You Will Learn</span>
          <ul className="lesson-goals-list">
            {lesson.objectives.map((obj) => (
              <li key={obj}>{obj}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  const renderSection = (sec, compact = false, showHeading = true, sectionKey = 'sec1') => {
    if (!sec) return null;
    const secText = `${sec.title}. ${sec.points.map((pt) => `${pt.name}. ${pt.desc}`).join(' ')}`;
    return (
      <div style={{ marginTop: compact ? 8 : 0 }}>
        {showHeading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <h2 className="section-heading" style={{ fontSize: compact ? 19 : 21, margin: 0 }}>
              {sec.code} · {sec.title}
            </h2>
            <AudioButton
              audioId={`lesson-${lesson.id}-${sectionKey}`}
              text={secText}
              soundEnabled={soundEnabled}
              compact
              label={`Listen to ${sec.title}`}
            />
          </div>
        ) : null}
        <div className="visual-lesson-box" style={{ padding: compact ? 14 : 18, marginBottom: 12 }}>
          <SubtopicVisual id={sec.visualId} />
        </div>
        <div className="mobile-swipe-hint" aria-hidden="true">← Swipe diagram to view all →</div>
        <div className="subtopics-stack" style={{ marginBottom: 12 }}>
          {sec.points.map((pt) => (
            <div key={pt.name} className="subtopic-card" style={{ padding: compact ? '10px 12px' : '12px 14px' }}>
              <span className="subtopic-code">✓</span>
              <div>
                <div className="subtopic-title">{pt.name}</div>
                <p className="subtopic-rule" style={{ margin: 0 }}>{pt.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMistakes = (showLabel = true) => (
    <div className="lesson-compact-mistakes">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {showLabel ? <span className="small-label">Common Mistakes to Avoid</span> : <span className="small-label">Avoid vs Better</span>}
        <AudioButton
          audioId={`lesson-${lesson.id}-mistakes`}
          text={lesson.mistakes.map((m) => `Avoid: ${m.wrong} Better: ${m.right} Why: ${m.why}`).join(' ')}
          soundEnabled={soundEnabled}
          compact
          label="Listen to common mistakes"
        />
      </div>
      {lesson.mistakes.map((m, idx) => (
        <div key={idx} className="loop-step" style={{ margin: 0, padding: '12px 14px', background: '#faf9fd' }}>
          <div className="wr-grid" style={{ marginBottom: 6 }}>
            <div className="wr-card is-wrong" style={{ padding: '10px 12px' }}>
              <div className="wr-label">✗ Avoid</div>
              <div className="wr-text" style={{ fontSize: 16 }}>{m.wrong}</div>
            </div>
            <div className="wr-card is-right" style={{ padding: '10px 12px' }}>
              <div className="wr-label">✓ Better</div>
              <div className="wr-text" style={{ fontSize: 16 }}>{m.right}</div>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)', fontWeight: 700 }}>Why: {m.why}</p>
        </div>
      ))}
    </div>
  );

  const renderLab = (title = 'Try It · Interactive Mini-Lab') => (
    <div className="loop-step is-lab" style={{ marginTop: 12 }}>
      <div className="loop-header" style={{ marginBottom: 8 }}>
        <span className="step-chip"><Icon name="spark" size={14} /> {title}</span>
      </div>
      <VocabLab type={lesson.labType} />
    </div>
  );

  return (
    <section className="theater-screen" aria-label={`Chapter ${lesson.number}: ${lesson.title}`}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onSelectLessonIdx(null)}>
          <Icon name="back" size={16} />
          <span>All Chapters</span>
        </button>

        <div className="theater-dots" aria-label={`Scene ${lessonPage + 1} of ${totalPages}`}>
          {pageFlow.map((_, i) => (
            <span key={i} className={`theater-dot ${lessonPage === i ? 'is-active' : lessonPage > i ? 'is-done' : ''}`} />
          ))}
        </div>

        <AudioButton
          audioId={pageAudio.id}
          text={pageAudio.text}
          soundEnabled={soundEnabled}
          label={pageAudio.label}
          stopLabel="Stop Audio"
        />
      </div>

      <span className="eyebrow is-purple">{CHAPTER_EMOJIS[lesson.id] || '✨'} Chapter {lesson.number} · {lesson.title}</span>

      <div className="kid-step-bar" role="tablist" aria-label="Chapter Steps">
        {[
          { idx: 0, label: '1. 🎬 Watch' },
          { idx: 1, label: '2. 🧩 Play' },
          { idx: 2, label: '3. ⭐ Stars' },
        ].map((step) => (
          <button
            key={step.idx}
            type="button"
            role="tab"
            aria-selected={lessonPage === step.idx}
            className={`kid-step-tab ${lessonPage === step.idx ? 'is-active' : lessonPage > step.idx ? 'is-done' : ''}`}
            onClick={() => {
              stopNarration();
              playSound('tap', soundEnabled);
              setLessonPage(step.idx);
            }}
          >
            {step.label}
          </button>
        ))}
      </div>

      {currentView === 'story-picture' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 4 }}>{lesson.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{lesson.subtitle}</p>
          {lesson.story ? (
            <div className="story-dialogue-box" style={{ padding: '12px 14px', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="story-avatar" aria-hidden="true">🦉</div>
                  <div>
                    <div className="story-speaker">Pip’s Story · {lesson.story.title}</div>
                    <p className="story-line-text" style={{ fontSize: 14.5 }}>{lesson.story.lines[0]}</p>
                  </div>
                </div>
                <AudioButton
                  audioId={`lesson-${lesson.id}-story`}
                  text={lesson.story.lines.join(' ')}
                  soundEnabled={soundEnabled}
                  compact
                  label="Listen to Story"
                />
              </div>
            </div>
          ) : null}
          <AnimatedTopicStage topicId={lesson.id} soundEnabled={soundEnabled} />
          <div className="kid-card-band" style={{ background: 'var(--purple-soft)', borderColor: 'var(--purple-border)', marginTop: 14 }}>
            <div className="small-label" style={{ color: 'var(--purple-primary)' }}>✨ Magic Rule</div>
            <p style={{ margin: '4px 0 0', fontWeight: 700, fontSize: 15.5, color: 'var(--text)' }}>{lesson.definition}</p>
          </div>
        </div>
      ) : null}

      {currentView === 'play-try' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 10 }}>🧩 Play &amp; Try · {lesson.title}</h1>
          {renderLab('Try It · Interactive Game')}
          <div style={{ marginTop: 16 }}>
            {renderSection(sec1, true, true, 'sec1')}
          </div>
        </div>
      ) : null}

      {currentView === 'check-summary' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 12 }}>Quick Check & Summary</h1>

          {lesson.quickChecks.map((q, qIdx) => {
            const pick = checkPicks[q.id];
            const opts = shuffledChecks[q.id] || q.options;
            const hintOpen = Boolean(checkHints[q.id]);
            return (
              <div key={q.id} className="loop-step is-trap">
                <div className="loop-header">
                  <span className="step-chip"><Icon name="check" size={14} /> Check {qIdx + 1} of {lesson.quickChecks.length}</span>
                  <AudioButton audioId={`${q.id}-q`} text={q.question} soundEnabled={soundEnabled} compact label="Read question" />
                </div>
                <p style={{ fontWeight: 700, fontSize: 17.5, marginBottom: 10 }}>{q.question}</p>
                <div className="options-grid cols-3">
                  {opts.map((opt) => {
                    const isThis = pick?.opt === opt;
                    const cls = isThis ? (pick.ok ? 'is-correct' : 'is-retry') : '';
                    return (
                      <button key={opt} type="button" className={`option-btn ${cls}`} onClick={() => handleCheckPick(q, opt)}>
                        {isThis ? <Icon name={pick.ok ? 'check' : 'retry'} size={16} /> : null}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {!pick?.ok ? (
                    <div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          const nextOpen = !hintOpen;
                          setCheckHints((prev) => ({ ...prev, [q.id]: nextOpen }));
                          if (nextOpen) playAudioById(`${q.id}-h`, q.hint, soundEnabled);
                          else stopNarration();
                        }}
                      >
                        <Icon name="hint" size={15} />
                        <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
                      </button>
                    </div>
                  ) : null}
                  {hintOpen && !pick?.ok ? (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ flex: 1 }}><FeedbackPanel state="hint" title="Hint" message={q.hint} /></div>
                      <AudioButton audioId={`${q.id}-h`} text={q.hint} soundEnabled={soundEnabled} compact label="Listen to hint" />
                    </div>
                  ) : null}
                  {pick ? (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ flex: 1 }}>
                        <FeedbackPanel
                          state={pick.ok ? 'correct' : 'retry'}
                          title={pick.ok ? 'Well done!' : 'Try again'}
                          message={pick.ok ? q.explanation : 'Look at the hint and choose another answer.'}
                        />
                      </div>
                      {pick.ok ? <AudioButton audioId={`${q.id}-e`} text={q.explanation} soundEnabled={soundEnabled} compact label="Listen to explanation" /> : null}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}

          <div className="loop-step is-rule">
            <div className="loop-header">
              <span className="step-chip"><Icon name="spark" size={14} /> Lesson Summary</span>
              <AudioButton audioId={`lesson-${lesson.id}-summary`} text={lesson.summary.join(' ')} soundEnabled={soundEnabled} compact label="Listen to summary" />
            </div>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, fontWeight: 700 }}>
              {lesson.summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="lesson-pager">
        <button type="button" className="btn btn-outline" disabled={lessonPage === 0} onClick={() => goPage(lessonPage - 1)}>
          <Icon name="back" size={16} />
          <span>Previous</span>
        </button>

        <span className="small-label">Page {lessonPage + 1} of {totalPages}</span>

        {lessonPage < totalPages - 1 ? (
          <button type="button" className="btn btn-primary" onClick={() => goPage(lessonPage + 1)}>
            <span>Next</span>
            <Icon name="next" size={16} />
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={handleFinishLessonClick}>
            <Icon name="check" size={16} />
            <span>{nextLesson ? 'Complete Lesson' : 'Finish All Lessons'}</span>
          </button>
        )}
      </div>

      {showCompleteModal ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="lesson-done-title">
          <div className="modal-card" style={{ textAlign: 'center', maxWidth: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <MasteryBadge size={92} />
            </div>
            <span className="eyebrow is-purple" style={{ marginBottom: 8 }}>{lesson.code} Complete</span>
            <h2 id="lesson-done-title" style={{ fontSize: 25, fontWeight: 800, marginBottom: 8 }}>
              Congratulations!
            </h2>
            <p style={{ color: 'var(--text-body)', fontSize: 16, marginBottom: 10 }}>
              You completed <strong>Lesson {lesson.number}: {lesson.title}</strong>!
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 20 }}>
              {nextLesson
                ? `Ready for Chapter ${nextLesson.number}: ${nextLesson.title}?`
                : 'You finished all 12 chapters! Ready for Practice?'}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setShowCompleteModal(false);
                  onSelectLessonIdx(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                All Chapters
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setShowCompleteModal(false);
                  setLessonPage(0);
                  if (nextLesson) onSelectLessonIdx(selectedLessonIdx + 1);
                  else onOpenPractice();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span>{nextLesson ? `Start Chapter ${nextLesson.number} →` : 'Go to Practice →'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
