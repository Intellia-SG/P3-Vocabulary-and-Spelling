import { useEffect, useMemo, useState } from 'react';
import { LESSONS } from '../data/lessonsData';
import { CARD_THEMES, CORE_TOPICS } from '../data/moduleMeta';
import { PRACTICE_WORLDS } from '../data/practiceData';
import { VocabLab } from '../labs/VocabLabs';
import { SubtopicVisual } from '../components/SubtopicVisuals';
import { SceneImage } from '../components/SceneImage';
import { InteractiveScene } from '../components/InteractiveScene';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { MasteryBadge } from '../components/MasteryBadge';
import { AudioButton } from '../components/AudioButton';
import { Icon } from '../components/Icons';
import { checkAnswer, shuffleArray } from '../utils/quizLogic';
import { playAudioById, playSound, stopNarration } from '../utils/sound';

const SHORT_LESSONS = new Set(['completing-sentences', 'writing-messages-notes', 'spelling-punctuation']);

function buildLessonPages(lesson) {
  if (!lesson) return [];
  if (SHORT_LESSONS.has(lesson.id)) return ['intro-rules', 'lab-examples-mistakes', 'check-summary'];
  return ['intro-sec1', 'sec2-lab', 'examples-mistakes', 'check-summary'];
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
    if (currentView === 'sec2-lab' && sec2) {
      return {
        id: `lesson-${lesson.id}-sec2`,
        text: `${sec2.title}. ${sec2.points.map((pt) => `${pt.name}. ${pt.desc}`).join(' ')}`,
        label: 'Listen to Rules',
      };
    }
    if (currentView === 'examples-mistakes' || currentView === 'lab-examples-mistakes') {
      return {
        id: `lesson-${lesson.id}-mistakes`,
        text: lesson.mistakes.map((m) => `Avoid: ${m.wrong} Better: ${m.right} Why: ${m.why}`).join(' '),
        label: 'Listen to Mistakes',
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
  }, [lesson, currentView, sec2]);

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
      <section aria-label="Vocabulary & Spelling Lessons">
        <div className="page-toolbar">
          <div className="page-title-row">
            <h1>Vocabulary &amp; Spelling Lessons</h1>
            <span className="count-pill">{completedLessons.length} / {LESSONS.length} Completed</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenPractice}>
              <Icon name="compass" size={16} />
              <span>Practice Sets</span>
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenChallenge}>
              <Icon name="spark" size={16} />
              <span>Challenge</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenQuiz}>
              <Icon name="check" size={16} />
              <span>Exam</span>
            </button>
          </div>
        </div>

        <div className="lab-pill-row" style={{ marginBottom: 16 }}>
          {[
            { id: 'ALL', label: '✨ All 12 Skills' },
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

        <div className="lessons-grid">
          {LESSONS.map((l, idx) => {
            const topicMeta = CORE_TOPICS[idx];
            if (phaseFilter !== 'ALL' && topicMeta?.phase !== phaseFilter) return null;
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const world = PRACTICE_WORLDS.find((w) => w.topicId === l.id);
            const solvedInWorld = world ? world.questions.filter((q) => solvedPracticeIds.includes(q.id)).length : 0;
            const totalInWorld = world ? world.questions.length : 5;
            const done = completedLessons.includes(l.id);
            const pct = Math.round(((done ? 1 : 0) * 0.4 + (solvedInWorld / totalInWorld) * 0.6) * 100);

            return (
              <article
                key={l.id}
                className="explorer-card"
                style={{ '--card-accent': theme.accent }}
              >
                <button
                  type="button"
                  className="explorer-card-main"
                  onClick={() => onSelectLessonIdx(idx)}
                  aria-label={`Open ${l.code} Lesson ${l.number}: ${l.title}`}
                >
                  <div className="explorer-media">
                    <SceneImage src={topicMeta?.image || l.image} alt={`${l.title} illustration`} />
                    <span className="card-lesson-badge">{done ? '✓ ' : ''}{l.code} · Lesson {l.number}</span>
                    <span className="card-skill-pill">{topicMeta?.skillPill}</span>
                  </div>

                  <div className="explorer-body">
                    <div className="explorer-title">
                      <Icon name={topicMeta?.icon || 'book'} size={18} />
                      <span>{l.title}</span>
                    </div>
                    <p className="explorer-sub">{l.subtitle}</p>
                  </div>
                </button>

                <div className="explorer-foot explorer-foot-bar">
                  <span style={{ color: 'var(--text-muted)' }}>Practise: {solvedInWorld}/{totalInWorld}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AudioButton
                      audioId={`lesson-${l.id}-card`}
                      text={`Lesson ${l.number}: ${l.title}. ${l.subtitle}`}
                      soundEnabled={soundEnabled}
                      compact
                      label={`Listen to Lesson ${l.number}: ${l.title}`}
                    />
                    <button
                      type="button"
                      className="explorer-open-btn"
                      onClick={() => onSelectLessonIdx(idx)}
                    >
                      Open Lesson →
                    </button>
                  </div>
                </div>

                <div className="explorer-progress">
                  <div className="explorer-progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </article>
            );
          })}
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
    <section className="panel-card" aria-label={`Lesson ${lesson.number}: ${lesson.title}`}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onSelectLessonIdx(null)}>
          <Icon name="back" size={16} />
          <span>All Lesson Cards</span>
        </button>

        <AudioButton
          audioId={pageAudio.id}
          text={pageAudio.text}
          soundEnabled={soundEnabled}
          label={pageAudio.label}
          stopLabel="Stop Audio"
        />
      </div>

      <span className="eyebrow is-purple">{lesson.code} · Lesson {lesson.number} · {lesson.title}</span>

      {currentView === 'intro-rules' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 4 }}>{lesson.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14.5, fontWeight: 700, marginBottom: 14 }}>{lesson.subtitle}</p>
          {lesson.story ? (
            <div className="story-dialogue-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span className="step-chip" style={{ background: '#f59e0b', color: '#fff' }}>
                  📖 Story Episode · {lesson.story.title}
                </span>
                <AudioButton
                  audioId={`lesson-${lesson.id}-story`}
                  text={lesson.story.lines.join(' ')}
                  soundEnabled={soundEnabled}
                  compact
                  label="Listen to Story"
                />
              </div>
              <div className="story-bubbles">
                {lesson.story.lines.map((line, i) => {
                  const isPip = line.includes('Pip');
                  const isMei = line.includes('Mei') || line.includes('Maya') || line.includes('Mum');
                  const avatar = isPip ? '🦉' : isMei ? '👧' : '🧒';
                  const speaker = isPip ? 'Pip the Owl' : isMei ? 'Mei' : 'Leo';
                  return (
                    <div key={i} className="story-bubble">
                      <div className="story-avatar" aria-hidden="true">{avatar}</div>
                      <div>
                        <div className="story-speaker">{speaker}</div>
                        <p className="story-line-text">{line}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
          {renderIntroHero()}
          <div className="visual-pair-grid">
            {renderSection(sec1, true, true, 'sec1')}
            {renderSection(sec2, true, true, 'sec2')}
          </div>
        </div>
      ) : null}

      {currentView === 'lab-examples-mistakes' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 6 }}>Try It & Common Mistakes</h1>
          {renderLab('Try It Live')}
          <div style={{ marginTop: 14 }}>{renderMistakes()}</div>
        </div>
      ) : null}

      {currentView === 'intro-sec1' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 4 }}>{lesson.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14.5, fontWeight: 700, marginBottom: 14 }}>{lesson.subtitle}</p>
          {lesson.story ? (
            <div className="story-dialogue-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span className="step-chip" style={{ background: '#f59e0b', color: '#fff' }}>
                  📖 Story Episode · {lesson.story.title}
                </span>
                <AudioButton
                  audioId={`lesson-${lesson.id}-story`}
                  text={lesson.story.lines.join(' ')}
                  soundEnabled={soundEnabled}
                  compact
                  label="Listen to Story"
                />
              </div>
              <div className="story-bubbles">
                {lesson.story.lines.map((line, i) => {
                  const isPip = line.includes('Pip');
                  const isMei = line.includes('Mei') || line.includes('Maya') || line.includes('Mum');
                  const avatar = isPip ? '🦉' : isMei ? '👧' : '🧒';
                  const speaker = isPip ? 'Pip the Owl' : isMei ? 'Mei' : 'Leo';
                  return (
                    <div key={i} className="story-bubble">
                      <div className="story-avatar" aria-hidden="true">{avatar}</div>
                      <div>
                        <div className="story-speaker">{speaker}</div>
                        <p className="story-line-text">{line}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
          {renderIntroHero()}
          {renderSection(sec1, true, true, 'sec1')}
        </div>
      ) : null}

      {currentView === 'sec2-lab' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 10 }}>{sec2?.title} & Try It</h1>
          {renderSection(sec2, true, false, 'sec2')}
          {renderLab('Try It · Interactive Mini-Lab')}
        </div>
      ) : null}

      {currentView === 'examples-mistakes' ? (
        <div style={{ marginTop: 6 }}>
          <h1 className="screen-title" style={{ marginBottom: 10 }}>Model Examples & Common Mistakes</h1>
          <div className="clue-example-box">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
              <span className="small-label">Strong Examples</span>
              <AudioButton audioId={`lesson-${lesson.id}-examples`} text={lesson.examples.join(' ')} soundEnabled={soundEnabled} compact label="Listen to examples" />
            </div>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 5, fontWeight: 700, color: 'var(--text)' }}>
              {lesson.examples.map((ex) => (
                <li key={ex}>{ex}</li>
              ))}
            </ul>
          </div>
          {renderMistakes(false)}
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
                ? `Ready for the next lesson: Lesson ${nextLesson.number} — ${nextLesson.title}?`
                : 'You finished all 12 writing lessons! Ready for Exam Practise?'}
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
                All Lessons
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
                <span>{nextLesson ? `Start Lesson ${nextLesson.number} →` : 'Go to Exam Practise →'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
