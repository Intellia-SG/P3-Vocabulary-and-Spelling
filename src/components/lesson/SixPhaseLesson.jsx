import { useEffect, useRef, useState } from 'react';
import { evaluateLessonPerformance, evaluateLessonRetention } from '../../data/curriculumLessons';
import { AnimeActor } from '../AnimeActors';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { Icon } from '../Icons';
import { playSound, speakText, stopNarration, subscribeAudioState } from '../../utils/sound';
import {
  PHASE_STATUS,
  computeSkippedOnNavigate,
  formatPhaseProgressLabel,
  getLessonPhaseSummary,
  getPhaseProgressDetail,
} from '../../utils/lessonProgress';

const OPT_KEYS = ['A', 'B', 'C', 'D'];

function normalise(val) {
  return String(val || '')
    .replace(/[\u2018\u2019]/g, "'")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function renderFormattedPrompt(text) {
  if (!text || !text.includes('*')) return text;
  return text.split(/(\*[^*]+\*)/g).map((part, idx) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
      <u key={idx} className="v01-underline">{part.slice(1, -1)}</u>
    ) : (
      part
    )
  );
}

export function SixPhaseLesson({
  lesson,
  hero = 'leo',
  soundEnabled = true,
  sceneAutoPlay = false,
  onSceneAutoPlayChange,
  isLessonMarkedComplete = false,
  savedState = null,
  onSaveState,
  onBackToLessons,
  onLessonComplete,
  onNextLesson = null,
  hasNextLesson = false,
  onOpenPractice,
  onOpenRevision,
  onRecordMistake,
  wordBookBookmarks = [],
  onToggleBookmark,
}) {
  const firstExId = lesson.learn?.workedExamples?.[0]?.id || 'we-1';

  const [phaseIdx, setPhaseIdx] = useState(savedState?.phaseIdx || 0);
  const [beatIdx, setBeatIdx] = useState(savedState?.beatIdx || 0);
  const [checkpointPick, setCheckpointPick] = useState(savedState?.checkpointPick || null);

  // Phase 3 state
  const [openExample, setOpenExample] = useState(savedState?.openExample || firstExId);
  const [guidedPicks, setGuidedPicks] = useState(savedState?.guidedPicks || {});
  const [guidedHints, setGuidedHints] = useState({});

  // Phase 4 state
  const [gameIdx, setGameIdx] = useState(savedState?.gameIdx || 0);
  const [gamePick, setGamePick] = useState(savedState?.gamePick || null);
  const [gameScore, setGameScore] = useState(savedState?.gameScore || 0);
  const [gameDone, setGameDone] = useState(Boolean(savedState?.gameDone));
  // Compound Snap (V-03) and Clue Detective (V-07) interaction state
  const [snapLeft, setSnapLeft] = useState(null);
  const [snapRight, setSnapRight] = useState(null);
  const [snapFeedback, setSnapFeedback] = useState(null);
  const [spottedClues, setSpottedClues] = useState([]);
  const [clueWarn, setClueWarn] = useState(false);

  const [indepPicks, setIndepPicks] = useState(savedState?.indepPicks || {});
  const [indepTypedMap, setIndepTypedMap] = useState(() => ({
    ...(savedState?.indepTyped ? { 'ip-6': savedState.indepTyped } : {}),
    ...(savedState?.indepTypedMap || {}),
  }));
  const [indepTypedResults, setIndepTypedResults] = useState(() => ({
    ...(savedState?.indepTypedResult ? { 'ip-6': savedState.indepTypedResult } : {}),
    ...(savedState?.indepTypedResults || {}),
  }));

  // Phase 5 state
  const [spellingInputs, setSpellingInputs] = useState(savedState?.spellingInputs || {});
  const [spellingChecks, setSpellingChecks] = useState(savedState?.spellingChecks || {});
  const [flipPicks, setFlipPicks] = useState(savedState?.flipPicks || {});

  // Phase 6 state
  const [assessAnswers, setAssessAnswers] = useState(savedState?.assessAnswers || {});
  const [assessSubmitted, setAssessSubmitted] = useState(Boolean(savedState?.assessSubmitted));
  const [completedAt, setCompletedAt] = useState(savedState?.completedAt || null);
  const [retainedAt, setRetainedAt] = useState(savedState?.retainedAt || null);

  // Honest phase tracking metadata (backward-compatible with pre-fix savedState)
  const initialPhaseId = lesson.phases[savedState?.phaseIdx || 0]?.id || 'discover';
  const [visitedPhases, setVisitedPhases] = useState(() => {
    const base = Array.isArray(savedState?.visitedPhases) ? savedState.visitedPhases : [];
    return base.includes(initialPhaseId) ? base : [...base, initialPhaseId];
  });
  const [seenBeats, setSeenBeats] = useState(() => {
    const base = Array.isArray(savedState?.seenBeats) ? savedState.seenBeats : [];
    const cur = savedState?.beatIdx || 0;
    return initialPhaseId === 'discover' && !base.includes(cur) ? [...base, cur] : base;
  });
  const [seenExamples, setSeenExamples] = useState(() =>
    Array.isArray(savedState?.seenExamples) ? savedState.seenExamples : []
  );
  const [skippedPhases, setSkippedPhases] = useState(() =>
    Array.isArray(savedState?.skippedPhases) ? savedState.skippedPhases : []
  );
  const [understandConfirmed, setUnderstandConfirmed] = useState(Boolean(savedState?.understandConfirmed));

  const [audioState, setAudioState] = useState({ playing: false, loading: false, url: null, reason: null });
  const skipNextAutoKeyRef = useRef(null);
  const loadedLessonIdRef = useRef(lesson.id);

  useEffect(() => subscribeAudioState(setAudioState), []);
  // Stop active audio cleanly when exiting the lesson
  useEffect(() => () => stopNarration(), []);

  const isClipActive = (tag) => audioState.url === tag && (audioState.playing || audioState.loading);
  const renderAudioIcon = (tag, size = 14) =>
    isClipActive(tag) && audioState.playing ? (
      <span className="v2-eq" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    ) : (
      <Icon name={isClipActive(tag) ? 'stop' : 'sound-on'} size={size} />
    );
  const triggerClip = (text, tag) => {
    if (!soundEnabled) return;
    if (isClipActive(tag)) stopNarration();
    else speakText(text, true, tag);
  };

  // Reset local view state when lesson switches cleanly
  useEffect(() => {
    setPhaseIdx(savedState?.phaseIdx || 0);
    setBeatIdx(savedState?.beatIdx || 0);
    setCheckpointPick(savedState?.checkpointPick || null);
    setOpenExample(savedState?.openExample || (lesson.learn?.workedExamples?.[0]?.id || 'we-1'));
    setGuidedPicks(savedState?.guidedPicks || {});
    setGuidedHints({});
    setGameIdx(savedState?.gameIdx || 0);
    setGamePick(savedState?.gamePick || null);
    setGameScore(savedState?.gameScore || 0);
    setGameDone(Boolean(savedState?.gameDone));
    setSnapLeft(null);
    setSnapRight(null);
    setSnapFeedback(null);
    setSpottedClues([]);
    setClueWarn(false);
    setIndepPicks(savedState?.indepPicks || {});
    setIndepTypedMap({
      ...(savedState?.indepTyped ? { 'ip-6': savedState.indepTyped } : {}),
      ...(savedState?.indepTypedMap || {}),
    });
    setIndepTypedResults({
      ...(savedState?.indepTypedResult ? { 'ip-6': savedState.indepTypedResult } : {}),
      ...(savedState?.indepTypedResults || {}),
    });
    setSpellingInputs(savedState?.spellingInputs || {});
    setSpellingChecks(savedState?.spellingChecks || {});
    setFlipPicks(savedState?.flipPicks || {});
    setAssessAnswers(savedState?.assessAnswers || {});
    setAssessSubmitted(Boolean(savedState?.assessSubmitted));
    setCompletedAt(savedState?.completedAt || null);
    setRetainedAt(savedState?.retainedAt || null);
    const nextInitPhaseId = lesson.phases[savedState?.phaseIdx || 0]?.id || 'discover';
    const nextVisited = Array.isArray(savedState?.visitedPhases) ? savedState.visitedPhases : [];
    setVisitedPhases(nextVisited.includes(nextInitPhaseId) ? nextVisited : [...nextVisited, nextInitPhaseId]);
    const nextBeats = Array.isArray(savedState?.seenBeats) ? savedState.seenBeats : [];
    const nextBeatIdx = savedState?.beatIdx || 0;
    setSeenBeats(nextInitPhaseId === 'discover' && !nextBeats.includes(nextBeatIdx) ? [...nextBeats, nextBeatIdx] : nextBeats);
    setSeenExamples(Array.isArray(savedState?.seenExamples) ? savedState.seenExamples : []);
    setSkippedPhases(Array.isArray(savedState?.skippedPhases) ? savedState.skippedPhases : []);
    setUnderstandConfirmed(Boolean(savedState?.understandConfirmed));
    loadedLessonIdRef.current = lesson.id;
  }, [lesson.id]);

  // Auto-persist mid-lesson and post-lesson state
  useEffect(() => {
    if (loadedLessonIdRef.current !== lesson.id) return;
    onSaveState?.({
      phaseIdx,
      beatIdx,
      checkpointPick,
      openExample,
      guidedPicks,
      gameIdx,
      gamePick,
      gameScore,
      gameDone,
      indepPicks,
      indepTyped: indepTypedMap['ip-6'] || '',
      indepTypedResult: indepTypedResults['ip-6'] || null,
      indepTypedMap,
      indepTypedResults,
      spellingInputs,
      spellingChecks,
      flipPicks,
      assessAnswers,
      assessSubmitted,
      completedAt,
      retainedAt,
      visitedPhases,
      seenBeats,
      seenExamples,
      skippedPhases,
      understandConfirmed,
    });
  }, [
    lesson.id,
    phaseIdx,
    beatIdx,
    checkpointPick,
    openExample,
    guidedPicks,
    gameIdx,
    gamePick,
    gameScore,
    gameDone,
    indepPicks,
    indepTypedMap,
    indepTypedResults,
    spellingInputs,
    spellingChecks,
    flipPicks,
    assessAnswers,
    assessSubmitted,
    completedAt,
    retainedAt,
    visitedPhases,
    seenBeats,
    seenExamples,
    skippedPhases,
    understandConfirmed,
  ]);

  const phase = lesson.phases[phaseIdx] || lesson.phases[0];
  const curBeat = lesson.discover.beats[beatIdx] || lesson.discover.beats[0];
  const currentSceneTag = `${lesson.code.toLowerCase()}-beat-${beatIdx}`;

  // Helper to clear a phase from skippedPhases when the student actively engages in it
  const clearSkipped = (targetPhaseId) => {
    setSkippedPhases((prev) => (prev.includes(targetPhaseId) ? prev.filter((id) => id !== targetPhaseId) : prev));
  };

  // Build snapshot object for real phase completion status calculation
  const currentStateSnapshot = {
    phaseIdx,
    beatIdx,
    checkpointPick,
    openExample,
    guidedPicks,
    gameIdx,
    gamePick,
    gameScore,
    gameDone,
    indepPicks,
    indepTypedResult: indepTypedResults['ip-6'] || null,
    indepTypedResults,
    spellingChecks,
    flipPicks,
    assessAnswers,
    assessSubmitted,
    visitedPhases,
    seenBeats,
    seenExamples,
    skippedPhases,
    understandConfirmed,
  };
  const phaseSummary = getLessonPhaseSummary(lesson, currentStateSnapshot, {
    legacyCompleted: isLessonMarkedComplete,
  });

  // Mark lesson complete automatically once all 6 phases are genuinely completed
  useEffect(() => {
    if (loadedLessonIdRef.current !== lesson.id) return;
    if (phaseSummary.allCompleted && !isLessonMarkedComplete) {
      onLessonComplete?.(lesson.id);
    }
  }, [lesson.id, phaseSummary.allCompleted, isLessonMarkedComplete]);

  // Persistent scene narration auto-play across Next / Previous / Scene Dots / Lesson changes
  useEffect(() => {
    if (loadedLessonIdRef.current !== lesson.id) return undefined;
    if (phase.id !== 'discover' || !sceneAutoPlay || !soundEnabled || !curBeat) return undefined;
    const key = `${lesson.id}:${beatIdx}`;
    if (skipNextAutoKeyRef.current === key) {
      skipNextAutoKeyRef.current = null;
      return undefined;
    }
    speakText(curBeat.line, true, currentSceneTag);
    return undefined;
  }, [lesson.id, phase.id, beatIdx, sceneAutoPlay, soundEnabled]);

  const handleSceneReadAloud = () => {
    if (!soundEnabled || !curBeat) return;
    if (isClipActive(currentSceneTag)) {
      stopNarration();
      onSceneAutoPlayChange?.(false);
    } else {
      skipNextAutoKeyRef.current = `${lesson.id}:${beatIdx}`;
      onSceneAutoPlayChange?.(true);
      speakText(curBeat.line, true, currentSceneTag);
    }
  };

  const toggleSceneAutoPlay = () => {
    if (!soundEnabled) return;
    const next = !sceneAutoPlay;
    onSceneAutoPlayChange?.(next);
    if (!next) {
      stopNarration();
    } else if (curBeat && !isClipActive(currentSceneTag)) {
      skipNextAutoKeyRef.current = `${lesson.id}:${beatIdx}`;
      speakText(curBeat.line, true, currentSceneTag);
    }
  };

  const goPhase = (nextIdx, overrides = {}) => {
    stopNarration();
    playSound('tap', soundEnabled);
    const snapshot = { ...currentStateSnapshot, ...overrides };
    const nextSkipped = computeSkippedOnNavigate(lesson, snapshot, phaseIdx, nextIdx);
    setSkippedPhases(nextSkipped);

    const targetPhaseId = lesson.phases[nextIdx]?.id;
    if (targetPhaseId) {
      setVisitedPhases((prev) => (prev.includes(targetPhaseId) ? prev : [...prev, targetPhaseId]));
      if (targetPhaseId === 'discover') {
        setSeenBeats((prev) => (prev.includes(beatIdx) ? prev : [...prev, beatIdx]));
      }
      if (targetPhaseId === 'learn' && openExample) {
        setSeenExamples((prev) => (prev.includes(openExample) ? prev : [...prev, openExample]));
      }
    }

    setPhaseIdx(nextIdx);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBeat = (nextBeatIdx) => {
    stopNarration();
    playSound('tap', soundEnabled);
    clearSkipped('discover');
    setSeenBeats((prev) => (prev.includes(nextBeatIdx) ? prev : [...prev, nextBeatIdx]));
    setBeatIdx(nextBeatIdx);
  };

  let score = 0;
  let traps = 0;
  let nonTrapMisses = 0;
  const assessRows = lesson.assess.map((q) => {
    const raw = assessAnswers[q.id];
    const ok =
      q.inputType === 'text'
        ? (q.acceptedAnswers || []).some((ans) => normalise(ans) === normalise(raw))
        : raw === q.answer;
    if (ok) {
      score += 1;
    } else if (q.trapType && raw && q.trapType[raw] === 'same-opposite') {
      traps += 1;
    } else if (raw) {
      nonTrapMisses += 1;
    }
    return { q, raw, ok };
  });

  const answeredAssessCount = lesson.assess.filter((q) => String(assessAnswers[q.id] || '').trim().length > 0).length;
  const perf = evaluateLessonPerformance(score, lesson.assess.length, traps);
  const retention = evaluateLessonRetention(completedAt, retainedAt);

  const handleSubmitAssess = () => {
    stopNarration();
    const nowIso = new Date().toISOString();
    const firstCompletedAt = completedAt || nowIso;
    const prevRetention = evaluateLessonRetention(firstCompletedAt, retainedAt);
    const nextRetainedAt = prevRetention.canCheckNow && score >= 5 ? nowIso : retainedAt;

    // Record any assessment misses into Smart Revision Mistake Queue
    assessRows.forEach(({ q, raw, ok }) => {
      if (!ok) {
        const expected = q.inputType === 'text' ? q.acceptedAnswers?.[0] || '' : q.answer;
        const msg =
          q.inputType === 'text'
            ? q.wrongFeedbackText || q.hint || q.correctFeedback
            : q.wrongFeedback?.[raw] || q.correctFeedback;
        onRecordMistake?.({
          id: `${lesson.id}-${q.id}`,
          topicId: lesson.id,
          lessonCode: lesson.code,
          lessonTitle: lesson.title,
          source: `${lesson.code} Check`,
          prompt: q.passage ? `${q.passage} — ${q.prompt}` : q.prompt,
          wrongAnswer: String(raw || ''),
          correctAnswer: expected,
          options: q.options || null,
          inputType: q.inputType || 'mcq',
          hint: q.hint || q.kind,
          explanation: `${msg} Expected answer: "${expected}".`,
        });
      }
    });

    setAssessSubmitted(true);
    clearSkipped('assess');
    if (!completedAt) setCompletedAt(firstCompletedAt);
    if (nextRetainedAt !== retainedAt) setRetainedAt(nextRetainedAt);

    const postSubmitSnapshot = { ...currentStateSnapshot, assessSubmitted: true };
    const postSummary = getLessonPhaseSummary(lesson, postSubmitSnapshot, {
      legacyCompleted: isLessonMarkedComplete,
    });

    playSound(score >= 5 ? 'celebrate' : 'correct', soundEnabled);
    if (postSummary.allCompleted) {
      onLessonComplete?.(lesson.id);
    }
  };

  const resetAssess = () => {
    setAssessAnswers({});
    setAssessSubmitted(false);
  };

  const curGame = lesson.practise.gameItems[gameIdx];
  const gameType = lesson.practise.gameType || 'swap';

  const advanceGame = () => {
    setGamePick(null);
    setSnapLeft(null);
    setSnapRight(null);
    setSnapFeedback(null);
    setSpottedClues([]);
    setClueWarn(false);
    if (gameIdx + 1 >= lesson.practise.gameItems.length) {
      setGameDone(true);
      playSound('celebrate', soundEnabled);
    } else {
      setGameIdx((i) => i + 1);
    }
  };

  const restartGame = () => {
    setGameIdx(0);
    setGamePick(null);
    setSnapLeft(null);
    setSnapRight(null);
    setSnapFeedback(null);
    setSpottedClues([]);
    setClueWarn(false);
    setGameScore(0);
    setGameDone(false);
  };

  const checkCompoundSnap = () => {
    if (!snapLeft || !snapRight) return;
    clearSkipped('practise');
    const ok = snapLeft === curGame.answerLeft && snapRight === curGame.answerRight;
    if (ok) {
      if (!snapFeedback?.ok) setGameScore((s) => s + 1);
      setSnapFeedback({ ok: true, text: curGame.correctFeedback });
      setGamePick(curGame.joined);
      playSound('correct', soundEnabled);
    } else {
      setSnapFeedback({
        ok: false,
        text: `"${snapLeft} + ${snapRight}" does not match the clue (${curGame.prompt}). ${curGame.hint}`,
      });
      playSound('retry', soundEnabled);
    }
  };

  // Word bank header helper
  const isV01Bank = Boolean(lesson.remember.wordBank[0]?.synonym !== undefined || lesson.remember.wordBank[0]?.antonym !== undefined);

  return (
    <div className="v01-shell" aria-label={`${lesson.code}: ${lesson.title}`}>
      {/* Lesson Banner */}
      <div className="v01-top">
        <div className="v01-top-left">
          <div className="v01-title-block">
            <div className="v01-badge-row">
              <Badge tone="brand">{lesson.code}</Badge>
              <span className="v01-meta-time">{lesson.estimatedTime}</span>
            </div>
            <h1 className="v01-main-title">{lesson.title}</h1>
            <p className="v01-subtitle">{lesson.subtitle}</p>
          </div>
        </div>
        <span className="v01-sitting-note">
          {phaseIdx < 3 ? lesson.sittings.a : lesson.sittings.b}
        </span>
      </div>

      {/* 6-Phase Stepper */}
      <nav className="v01-stepper" aria-label="Lesson phases">
        {lesson.phases.map((p, idx) => {
          const active = idx === phaseIdx;
          const st = phaseSummary.statuses[p.id] || PHASE_STATUS.NOT_STARTED;
          const isCompleted = st === PHASE_STATUS.COMPLETED;
          const isSkipped = st === PHASE_STATUS.SKIPPED;
          const isInProgress = st === PHASE_STATUS.IN_PROGRESS;
          const stepCls = active
            ? 'is-active'
            : isCompleted
            ? 'is-seen'
            : isSkipped
            ? 'is-skipped'
            : isInProgress
            ? 'is-in-progress'
            : '';
          const statusWord = isCompleted
            ? 'Completed'
            : isSkipped
            ? 'Skipped'
            : isInProgress
            ? 'In Progress'
            : 'Not Started';
          return (
            <button
              key={p.id}
              type="button"
              className={`v01-step ${stepCls}`}
              onClick={() => goPhase(idx)}
              aria-current={active ? 'step' : undefined}
              aria-label={`Phase ${p.num}: ${p.label} (${statusWord})`}
              title={`${p.label} — ${statusWord}`}
            >
              <span className="v01-step-num" aria-hidden="true">
                {isCompleted ? '✓' : isSkipped ? '⏭' : p.num}
              </span>
              <span className="v01-step-label">
                {p.label}
                {!active && isSkipped ? (
                  <span className="v01-step-status-tag">Skipped</span>
                ) : !active && isInProgress ? (
                  <span className="v01-step-status-tag">In progress</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </nav>
      <ProgressBar
        value={phaseSummary.completedCount}
        max={lesson.phases.length}
        label={formatPhaseProgressLabel(phaseSummary, lesson, phaseIdx)}
        tone={phaseSummary.allCompleted ? 'success' : 'brand'}
        size="sm"
      />

      {/* ===== PHASE 1: DISCOVER ===== */}
      {phase.id === 'discover' ? (
        <div className="v01-phase-stack">
          <Card padding="md" className="v01-obj-card">
            <div className="v01-section-head">
              <Badge tone="accent">Phase 1 · Discover ({phase.time})</Badge>
            </div>
            <h2 className="v01-h2">What I will learn today</h2>
            <ul className="v01-obj-list">
              {lesson.discover.objectives.map((obj) => (
                <li key={obj}>
                  <Icon name="check-circle" size={18} className="v01-check-icon" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
            <p className="v01-why">{lesson.discover.whyItMatters}</p>
          </Card>

          <Card padding="md" className="v01-story-card">
            <div className="v01-story-top">
              <div>
                <span className="v01-kicker">Story</span>
                <h2 className="v01-h2" style={{ margin: 0 }}>{lesson.discover.storyTitle}</h2>
              </div>
              <span className="v01-meta-time">Scene {beatIdx + 1} of {lesson.discover.beats.length}</span>
            </div>

            <div className="v01-story-layout">
              <div className="v01-story-media">
                <img src={lesson.discover.image} alt={lesson.discover.imageAlt} />
              </div>
              <div className="v01-dialogue-box">
                <div className="v01-speaker-row">
                  {curBeat.character === 'pip' ? (
                    <img
                      src="./assets/v2/pip-v2.jpg"
                      alt="Pip the Owl"
                      className="v01-pip-story-img"
                    />
                  ) : (
                    <AnimeActor
                      character={curBeat.character === 'leo' ? hero : curBeat.character}
                      mood={curBeat.mood}
                      size={56}
                    />
                  )}
                  <div>
                    <strong>{curBeat.character === 'leo' ? (hero === 'mei' ? 'Mei' : 'Leo') : curBeat.speaker}</strong>
                    <span className="v01-role-pill">{curBeat.role}</span>
                    {curBeat.highlight ? (
                      <span className="v01-role-pill is-spotlight">
                        Spotlight: {curBeat.highlight}
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="v01-dialogue-line">“{curBeat.line}”</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div className="v01-scene-dots" role="tablist" aria-label="Story scenes">
                    {lesson.discover.beats.map((b, i) => (
                      <button
                        key={i}
                        type="button"
                        role="tab"
                        aria-selected={i === beatIdx}
                        aria-label={`Scene ${i + 1}: ${b.speaker}`}
                        className={`v01-scene-dot ${i === beatIdx ? 'is-active' : ''}`}
                        onClick={() => goBeat(i)}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    className={`v01-auto-toggle ${sceneAutoPlay && soundEnabled ? 'is-on' : ''}`}
                    disabled={!soundEnabled}
                    aria-pressed={sceneAutoPlay && soundEnabled}
                    onClick={toggleSceneAutoPlay}
                    title={sceneAutoPlay ? 'Turn off automatic narration on next scenes' : 'Automatically read each scene as you move forward or back'}
                  >
                    <Icon name={sceneAutoPlay && soundEnabled ? 'sound-on' : 'sound-off'} size={13} />
                    <span>{sceneAutoPlay && soundEnabled ? 'Auto-read: On' : 'Auto-read: Off'}</span>
                  </button>
                </div>
                <div className="v01-dialogue-controls">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={beatIdx === 0}
                    onClick={() => goBeat(Math.max(0, beatIdx - 1))}
                  >
                    Previous
                  </Button>
                  <button
                    type="button"
                    className={`v2-btn v2-btn-${isClipActive(currentSceneTag) ? 'amber' : 'teal'} v2-btn-sm`}
                    disabled={!soundEnabled}
                    onClick={handleSceneReadAloud}
                    aria-pressed={isClipActive(currentSceneTag)}
                  >
                    {renderAudioIcon(currentSceneTag, 15)}
                    <span>{isClipActive(currentSceneTag) ? 'Stop' : 'Read Aloud'}</span>
                  </button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={beatIdx >= lesson.discover.beats.length - 1}
                    onClick={() => goBeat(Math.min(lesson.discover.beats.length - 1, beatIdx + 1))}
                  >
                    Next Scene
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <Card padding="md" className="v2-checkpoint-card">
            <Badge tone="brand">Concept Checkpoint</Badge>
            <h3 className="v01-h3" style={{ marginTop: 10 }}>{lesson.discover.checkpoint.prompt}</h3>
            <div className="v01-opt-row">
              {lesson.discover.checkpoint.options.map((opt, optIdx) => {
                const picked = checkpointPick === opt;
                const ok = opt === lesson.discover.checkpoint.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`v01-opt-btn ${picked ? (ok ? 'is-right' : 'is-wrong') : ''}`}
                    onClick={() => {
                      clearSkipped('discover');
                      setSeenBeats((prev) => (prev.includes(beatIdx) ? prev : [...prev, beatIdx]));
                      setCheckpointPick(opt);
                      playSound(ok ? 'correct' : 'retry', soundEnabled);
                      if (!ok) {
                        onRecordMistake?.({
                          id: `${lesson.id}-chk`,
                          topicId: lesson.id,
                          lessonCode: lesson.code,
                          lessonTitle: lesson.title,
                          source: `${lesson.code} Checkpoint`,
                          prompt: lesson.discover.checkpoint.prompt,
                          wrongAnswer: opt,
                          correctAnswer: lesson.discover.checkpoint.answer,
                          options: lesson.discover.checkpoint.options,
                          inputType: 'mcq',
                          hint: lesson.discover.objectives[0],
                          explanation: lesson.discover.checkpoint.feedback[opt] || lesson.discover.checkpoint.feedback[lesson.discover.checkpoint.answer],
                        });
                      }
                    }}
                  >
                    <span className="v01-opt-key" aria-hidden="true">
                      {picked ? (ok ? '✓' : '↻') : OPT_KEYS[optIdx] || optIdx + 1}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
            {checkpointPick ? (
              <div
                className={`v01-feedback ${checkpointPick === lesson.discover.checkpoint.answer ? 'is-right' : 'is-wrong'}`}
                aria-live="polite"
              >
                {lesson.discover.checkpoint.feedback[checkpointPick]}
              </div>
            ) : null}
          </Card>
        </div>
      ) : null}

      {/* ===== PHASE 2: UNDERSTAND ===== */}
      {phase.id === 'understand' ? (
        <div className="v01-phase-stack">
          <div className="v01-two-col">
            {lesson.understand.definitions.map((def) => (
              <Card key={def.title} padding="md" className={`v01-def-card is-${def.kind}`}>
                <div className="v01-def-symbol" aria-hidden="true">{def.symbol}</div>
                <Badge tone={def.kind === 'synonym' ? 'brand' : 'accent'}>{def.analogy}</Badge>
                <h2 className="v01-h2" style={{ marginTop: 10 }}>{def.title}</h2>
                <p className="v01-clue-line">{def.clue}</p>
                <p className="v01-body">{def.text}</p>
              </Card>
            ))}
          </div>

          {/* V-01 specific rich blocks preserved intact */}
          {lesson.understand.contrastRows ? (
            <Card padding="md">
              <h2 className="v01-h2">See them in context</h2>
              <div className="v01-table-wrap">
                <table className="v01-table v01-responsive-table">
                  <thead>
                    <tr>
                      <th>Idea</th>
                      <th>Plain Sentence</th>
                      <th>Similar (=)</th>
                      <th>Opposite (↔)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lesson.understand.contrastRows.map((row) => (
                      <tr key={row.idea}>
                        <td data-label="Idea"><strong>{row.idea}</strong></td>
                        <td data-label="Plain Sentence">{row.sentence}</td>
                        <td data-label="Similar (=)"><span className="v01-pill is-syn">{row.similar}</span></td>
                        <td data-label="Opposite (↔)"><span className="v01-pill is-ant">{row.opposite}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {lesson.understand.noisyNuance ? (
                <div className="v01-note-box">
                  <strong>*Nuance check — noisy vs loud:</strong> {lesson.understand.noisyNuance}
                </div>
              ) : null}
            </Card>
          ) : null}

          {lesson.understand.contextFitNote ? (
            <Card padding="md">
              <h2 className="v01-h2">Context fit matters</h2>
              <div className="v01-two-col">
                <div className="v01-compare is-good">
                  <strong>✓ Fits naturally</strong>
                  <p>{lesson.understand.contextFitNote.good}</p>
                </div>
                <div className="v01-compare is-bad">
                  <strong>✗ Does not fit</strong>
                  <p>{lesson.understand.contextFitNote.bad}</p>
                </div>
              </div>
              <p className="v01-body" style={{ marginTop: 10 }}>{lesson.understand.contextFitNote.explain}</p>
            </Card>
          ) : null}

          {lesson.understand.temperatureScale ? (
            <Card padding="md">
              <Badge tone="accent">Shades of Meaning</Badge>
              <h2 className="v01-h2" style={{ marginTop: 8 }}>Temperature scale (stronger vs weaker)</h2>
              <div className="v01-scale-group">
                <div className="v01-scale-row is-cold">
                  <span className="v01-scale-title">Cold side</span>
                  {lesson.understand.temperatureScale.cold.map((item) => (
                    <div key={item.word} className="v01-scale-chip">
                      <strong>{item.word}</strong>
                      <small>{item.note}</small>
                    </div>
                  ))}
                </div>
                <div className="v01-scale-row is-warm">
                  <span className="v01-scale-title">Warm / Hot side</span>
                  {lesson.understand.temperatureScale.warm.map((item) => (
                    <div key={item.word} className="v01-scale-chip">
                      <strong>{item.word}</strong>
                      <small>{item.note}</small>
                    </div>
                  ))}
                </div>
              </div>
              <div className="v01-safety-box">
                <Icon name="info" size={18} />
                <span>{lesson.understand.temperatureScale.boilingNote}</span>
              </div>
            </Card>
          ) : null}

          {/* General Tables for V-02 to V-12 */}
          {lesson.understand.tables?.map((tbl) => (
            <Card key={tbl.title} padding="md">
              <h2 className="v01-h2">{tbl.title}</h2>
              <div className="v01-table-wrap">
                <table className="v01-table v01-responsive-table">
                  <thead>
                    <tr>
                      {tbl.headers.map((h) => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {tbl.rows.map((r, rIdx) => (
                      <tr key={rIdx}>
                        {r.map((cell, cIdx) => (
                          <td key={cIdx} data-label={tbl.headers[cIdx]}>
                            {cIdx === 0 ? <strong>{cell}</strong> : cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}

          {/* General Structured Rules for V-03 to V-12 */}
          {lesson.understand.rules ? (
            <Card padding="md">
              <Badge tone="brand">Key Rules &amp; Examples</Badge>
              <h2 className="v01-h2" style={{ marginTop: 8 }}>How to apply this concept cleanly</h2>
              <div className="v01-q-stack">
                {lesson.understand.rules.map((r) => (
                  <div key={r.title} className="v01-q-card">
                    <div className="v01-q-prompt" style={{ margin: 0 }}>{r.title}</div>
                    <p className="v01-body">{r.detail}</p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {/* Callouts */}
          {lesson.understand.callouts?.map((c) => (
            <div key={c.title} className={c.tone === 'warn' ? 'v01-safety-box' : 'v01-note-box'}>
              <Icon name="info" size={18} />
              <div>
                <strong>{c.title}: </strong>
                <span>{c.text}</span>
              </div>
            </div>
          ))}

          {/* Explicit confirmation for reading-only Understand phase */}
          <div className={`v01-understand-confirm ${understandConfirmed ? 'is-confirmed' : ''}`}>
            <p>
              {understandConfirmed
                ? '✓ Great! You marked Understand as read.'
                : 'Finished reading the rules and examples above?'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {!understandConfirmed ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goPhase(Math.min(lesson.phases.length - 1, phaseIdx + 1))}
                >
                  Skip for now
                </Button>
              ) : null}
              <Button
                variant={understandConfirmed ? 'outline' : 'primary'}
                size="sm"
                onClick={() => {
                  setUnderstandConfirmed(true);
                  clearSkipped('understand');
                  playSound('correct', soundEnabled);
                  if (!understandConfirmed) {
                    goPhase(Math.min(lesson.phases.length - 1, phaseIdx + 1), { understandConfirmed: true });
                  }
                }}
              >
                <Icon name="check-circle" size={16} />
                <span>{understandConfirmed ? 'Marked Complete' : 'I Understand — Continue'}</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ===== PHASE 3: LEARN TOGETHER ===== */}
      {phase.id === 'learn' ? (
        <div className="v01-phase-stack">
          <Card padding="md">
            <Badge tone="brand">Step-by-Step Modeling</Badge>
            <h2 className="v01-h2" style={{ marginTop: 8 }}>3 Worked Examples</h2>
            <div className="v01-example-list">
              {lesson.learn.workedExamples.map((ex, i) => {
                const isOpen = openExample === ex.id;
                return (
                  <div key={ex.id} className={`v01-example-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="v01-example-trigger"
                      onClick={() => {
                        const nextOpen = isOpen ? null : ex.id;
                        setOpenExample(nextOpen);
                        clearSkipped('learn');
                        if (nextOpen) {
                          setSeenExamples((prev) => (prev.includes(ex.id) ? prev : [...prev, ex.id]));
                        }
                      }}
                      aria-expanded={isOpen}
                    >
                      <span>
                        <strong className="v01-example-num">Example {i + 1} · {ex.tag}</strong>
                        <span className="v01-example-prompt">{ex.prompt}</span>
                      </span>
                      <Icon name={isOpen ? 'check-circle' : 'next'} size={18} />
                    </button>
                    {isOpen ? (
                      <div className="v01-example-body">
                        <ol className="v01-steps-list">
                          {ex.steps.map((s) => <li key={s}>{s}</li>)}
                        </ol>
                        <div className="v01-feedback is-right">
                          <strong>Answer: {ex.answer}</strong> — {ex.resultSentence}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card padding="md">
            <Badge tone="accent">Guided Practice</Badge>
            <h2 className="v01-h2" style={{ marginTop: 8 }}>Try 3 together</h2>
            <div className="v01-q-stack">
              {lesson.learn.guided.map((q, idx) => {
                const pick = guidedPicks[q.id];
                const ok = pick === q.answer;
                const showHint = Boolean(guidedHints[q.id]);
                return (
                  <div key={q.id} className="v01-q-card">
                    <div className="v01-q-head">
                      <span className="v01-kicker">Guided {idx + 1} · {q.skill}</span>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Button
                          variant={isClipActive(`${lesson.code}-${q.id}`) ? 'accent' : 'outline'}
                          size="sm"
                          disabled={!soundEnabled}
                          onClick={() => triggerClip(q.prompt, `${lesson.code}-${q.id}`)}
                          aria-pressed={isClipActive(`${lesson.code}-${q.id}`)}
                        >
                          {renderAudioIcon(`${lesson.code}-${q.id}`, 14)}
                          <span>Listen</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setGuidedHints((p) => ({ ...p, [q.id]: !p[q.id] }))}
                        >
                          <Icon name="hint" size={14} />
                          <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
                        </Button>
                      </div>
                    </div>
                    <p className="v01-q-prompt">{q.prompt}</p>
                    {showHint ? <div className="v01-hint-box">{q.hint}</div> : null}
                    <div className="v01-opt-row">
                      {q.options.map((opt, optIdx) => {
                        const isThis = pick === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            className={`v01-opt-btn ${isThis ? (opt === q.answer ? 'is-right' : 'is-wrong') : ''}`}
                            onClick={() => {
                              clearSkipped('learn');
                              setGuidedPicks((p) => ({ ...p, [q.id]: opt }));
                              const right = opt === q.answer;
                              playSound(right ? 'correct' : 'retry', soundEnabled);
                              if (!right) {
                                onRecordMistake?.({
                                  id: `${lesson.id}-${q.id}`,
                                  topicId: lesson.id,
                                  lessonCode: lesson.code,
                                  lessonTitle: lesson.title,
                                  source: `${lesson.code} Guided`,
                                  prompt: q.prompt,
                                  wrongAnswer: opt,
                                  correctAnswer: q.answer,
                                  options: q.options,
                                  inputType: 'mcq',
                                  hint: q.hint,
                                  explanation: q.wrongFeedback?.[opt] || q.correctFeedback,
                                });
                              }
                            }}
                          >
                            <span className="v01-opt-key" aria-hidden="true">
                              {isThis ? (opt === q.answer ? '✓' : '↻') : OPT_KEYS[optIdx] || optIdx + 1}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {pick ? (
                      <div className={`v01-feedback ${ok ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                        {ok ? q.correctFeedback : q.wrongFeedback?.[pick]}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      ) : null}

      {/* ===== PHASE 4: PLAY & PRACTISE ===== */}
      {phase.id === 'practise' ? (
        <div className="v01-phase-stack">
          <Card padding="md" className="v01-game-card">
            <div className="v01-story-top">
              <div>
                <Badge tone="brand">Mini-Game · {lesson.practise.gameTitle}</Badge>
                <h2 className="v01-h2" style={{ marginTop: 8 }}>
                  {lesson.practise.gameInstruction || 'Complete the interactive activity!'}
                </h2>
              </div>
              <span className="v01-meta-time">
                {gameDone
                  ? `Finished · ${gameScore}/${lesson.practise.gameItems.length}`
                  : `Item ${gameIdx + 1} of ${lesson.practise.gameItems.length}`}
              </span>
            </div>

            {!gameDone ? (
              <div className="v01-game-stage">
                {/* Mode 1: V-01 Context Swap Studio */}
                {gameType === 'swap' ? (
                  <>
                    <span className={`v01-mission-tag ${curGame.mode === 'SAME' ? 'is-syn' : 'is-ant'}`}>
                      {curGame.mode === 'SAME' ? 'SWAP WITH SAME (=)' : 'FLIP TO OPPOSITE (↔)'}
                    </span>
                    <p className="v01-game-sentence">
                      {curGame.before}
                      <span className="v01-target-word">
                        {gamePick === curGame.answer ? curGame.answer : curGame.target}
                      </span>
                      {curGame.after}
                    </p>
                  </>
                ) : null}

                {/* Mode 2: V-03 Compound Word Snapper */}
                {gameType === 'compound-snap' ? (
                  <div className="v01-phase-stack" style={{ gap: 12 }}>
                    <p className="v01-game-sentence">{curGame.prompt}</p>
                    <div className="v01-two-col">
                      <div className="v01-q-card">
                        <span className="v01-kicker">Step 1 · Left Brick</span>
                        <div className="v01-opt-row">
                          {curGame.leftOptions.map((w) => (
                            <button
                              key={w}
                              type="button"
                              className={`v01-opt-btn ${snapLeft === w ? 'is-picked' : ''}`}
                              onClick={() => {
                                setSnapLeft(w);
                                setSnapFeedback(null);
                                playSound('tap', soundEnabled);
                              }}
                            >
                              {w}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="v01-q-card">
                        <span className="v01-kicker">Step 2 · Right Brick</span>
                        <div className="v01-opt-row">
                          {curGame.rightOptions.map((w) => (
                            <button
                              key={w}
                              type="button"
                              className={`v01-opt-btn ${snapRight === w ? 'is-picked' : ''}`}
                              onClick={() => {
                                setSnapRight(w);
                                setSnapFeedback(null);
                                playSound('tap', soundEnabled);
                              }}
                            >
                              {w}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="v01-game-after">
                      <div className="v01-note-box" style={{ margin: 0, flex: 1 }}>
                        <strong>Preview:</strong>{' '}
                        {snapLeft || '[ Left ]'} + {snapRight || '[ Right ]'} ={' '}
                        <strong>{snapLeft && snapRight ? `${snapLeft}${snapRight}` : '___'}</strong>
                      </div>
                      {!snapFeedback?.ok ? (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={!snapLeft || !snapRight}
                          onClick={checkCompoundSnap}
                        >
                          Snap Bricks Together
                        </Button>
                      ) : (
                        <Button variant="primary" size="sm" onClick={advanceGame}>
                          {gameIdx + 1 >= lesson.practise.gameItems.length ? 'Finish Game' : 'Next Item →'}
                        </Button>
                      )}
                    </div>
                    {snapFeedback ? (
                      <div className={`v01-feedback ${snapFeedback.ok ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                        {snapFeedback.text}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* Mode 3: V-07 2-Step Clue Spotter Detective */}
                {gameType === 'clue-detective' ? (() => {
                  const clueParts = curGame.sentenceParts.filter((p) => p.isClue);
                  const allCluesSpotted = clueParts.every((_, idx) => spottedClues.includes(idx));
                  return (
                    <div className="v01-phase-stack" style={{ gap: 12 }}>
                      <div className="v01-note-box" style={{ margin: 0 }}>
                        <strong>Step 1:</strong> Tap every highlighted clue phrase ({spottedClues.length}/{clueParts.length} spotted) inside the sentence below:
                      </div>
                      <p className="v01-game-sentence" style={{ lineHeight: 1.9 }}>
                        {curGame.sentenceParts.map((part, pIdx) => {
                          if (part.isTarget) {
                            return <strong key={pIdx} className="v01-target-word">{part.text}</strong>;
                          }
                          if (part.isClue) {
                            const clueIdx = curGame.sentenceParts.slice(0, pIdx + 1).filter((x) => x.isClue).length - 1;
                            const found = spottedClues.includes(clueIdx);
                            return (
                              <button
                                key={pIdx}
                                type="button"
                                className={`v01-clue-chip ${found ? 'is-found' : ''}`}
                                onClick={() => {
                                  setClueWarn(false);
                                  playSound('correct', soundEnabled);
                                  setSpottedClues((prev) => (prev.includes(clueIdx) ? prev : [...prev, clueIdx]));
                                }}
                              >
                                {found ? '✓ ' : ''}{part.text}
                              </button>
                            );
                          }
                          return (
                            <span
                              key={pIdx}
                              onClick={() => {
                                if (!allCluesSpotted) setClueWarn(true);
                              }}
                            >
                              {part.text}
                            </span>
                          );
                        })}
                      </p>
                      {clueWarn && !allCluesSpotted ? (
                        <div className="v01-feedback is-wrong">
                          Look for the highlighted clue buttons inside the sentence showing WHY or WHEN this happened!
                        </div>
                      ) : null}
                      <div className="v01-note-box" style={{ margin: 0, opacity: allCluesSpotted ? 1 : 0.65 }}>
                        <strong>Step 2:</strong> What does <strong>"{curGame.targetWord}"</strong> mean?
                        {!allCluesSpotted ? ' (Tap all clues above first to unlock!)' : ''}
                      </div>
                    </div>
                  );
                })() : null}

                {/* Mode 4: V-10 Proofread & Fix Workshop */}
                {gameType === 'proofread-fix' ? (
                  <>
                    <span className="v01-mission-tag is-ant">FIX THE SPELLING · {curGame.skill}</span>
                    <p className="v01-game-sentence">
                      {curGame.sentencePrefix}
                      <span className="v01-target-word">
                        {gamePick === curGame.answer ? curGame.answer : curGame.misspelled}
                      </span>
                      {curGame.sentenceSuffix}
                    </p>
                  </>
                ) : null}

                {/* Mode 5: V-04 Word Train */}
                {gameType === 'word-train' ? (
                  <>
                    <div className="v01-train-row">
                      <span className={`v01-train-car ${curGame.position === 'prefix' ? 'is-slot' : ''}`}>
                        {curGame.position === 'prefix' ? (gamePick || '? Prefix') : '—'}
                      </span>
                      <span className="v01-train-link">+</span>
                      <span className="v01-train-car is-base">{curGame.base}</span>
                      <span className="v01-train-link">+</span>
                      <span className={`v01-train-car ${curGame.position === 'suffix' ? 'is-slot' : ''}`}>
                        {curGame.position === 'suffix' ? (gamePick || '? Suffix') : '—'}
                      </span>
                    </div>
                    <p className="v01-game-sentence">{curGame.prompt}</p>
                  </>
                ) : null}

                {/* Mode 6: V-05 Root Scissors & Standard Choice Sentence */}
                {gameType === 'root-tree' || gameType === 'choice-sentence' ? (
                  <>
                    <span className="v01-mission-tag is-syn">
                      {curGame.taskType || curGame.tag || curGame.skill}
                    </span>
                    <p className="v01-game-sentence">{curGame.prompt}</p>
                  </>
                ) : null}

                {/* Shared 3-choice buttons + feedback for non-Compound-Snap games */}
                {gameType !== 'compound-snap' ? (() => {
                  const locked =
                    gameType === 'clue-detective' &&
                    !curGame.sentenceParts.filter((p) => p.isClue).every((_, i) => spottedClues.includes(i));
                  return (
                    <>
                      <div className="v01-opt-row">
                        {curGame.options.map((opt, optIdx) => {
                          const picked = gamePick === opt;
                          const ok = opt === curGame.answer;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={locked}
                              className={`v01-opt-btn ${picked ? (ok ? 'is-right' : 'is-wrong') : ''}`}
                              onClick={() => {
                                clearSkipped('practise');
                                if (!gamePick && ok) setGameScore((s) => s + 1);
                                setGamePick(opt);
                                playSound(ok ? 'correct' : 'retry', soundEnabled);
                              }}
                            >
                              <span className="v01-opt-key" aria-hidden="true">
                                {picked ? (ok ? '✓' : '↻') : OPT_KEYS[optIdx] || optIdx + 1}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                      {gamePick ? (
                        <div className="v01-game-after">
                          <div className={`v01-feedback ${gamePick === curGame.answer ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                            <strong>{curGame.skill}:</strong>{' '}
                            {gamePick === curGame.answer ? curGame.correctFeedback : curGame.wrongFeedback?.[gamePick]}
                          </div>
                          {gamePick === curGame.answer ? (
                            <Button variant="primary" size="sm" onClick={advanceGame}>
                              {gameIdx + 1 >= lesson.practise.gameItems.length ? 'Finish Game' : 'Next Item →'}
                            </Button>
                          ) : null}
                        </div>
                      ) : null}
                    </>
                  );
                })() : null}
              </div>
            ) : (
              <div className="v01-feedback is-right v01-game-done v2-spark-burst">
                <span className="v2-confetti-dot d1" aria-hidden="true" />
                <span className="v2-confetti-dot d2" aria-hidden="true" />
                <span className="v2-confetti-dot d3" aria-hidden="true" />
                <span className="v2-confetti-dot d4" aria-hidden="true" />
                <span className="v2-confetti-dot d5" aria-hidden="true" />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <strong>{lesson.practise.gameTitle} complete!</strong> First-try score: {gameScore} / {lesson.practise.gameItems.length}.
                </div>
                <Button variant="outline" size="sm" onClick={restartGame}>
                  Play Again
                </Button>
              </div>
            )}
          </Card>

          <Card padding="md">
            <Badge tone="accent">Independent Practice · Graduated Difficulty</Badge>
            <h2 className="v01-h2" style={{ marginTop: 8 }}>Build confidence on your own</h2>
            <div className="v01-q-stack">
              {lesson.practise.independent.map((q, idx) => {
                if (q.inputType === 'text') {
                  const val = indepTypedMap[q.id] || '';
                  const res = indepTypedResults[q.id];
                  return (
                    <div key={q.id} className="v01-q-card">
                      <div className="v01-q-head">
                        <span className="v01-kicker">{idx + 1}. {q.level} · {q.format}</span>
                        <Button
                          variant={isClipActive(`${lesson.code}-${q.id}`) ? 'accent' : 'outline'}
                          size="sm"
                          disabled={!soundEnabled}
                          onClick={() => triggerClip(q.prompt, `${lesson.code}-${q.id}`)}
                          aria-pressed={isClipActive(`${lesson.code}-${q.id}`)}
                        >
                          {renderAudioIcon(`${lesson.code}-${q.id}`, 14)}
                          <span>Listen</span>
                        </Button>
                      </div>
                      <p className="v01-q-prompt">{renderFormattedPrompt(q.prompt)}</p>
                      <div className="v01-input-row">
                        <input
                          type="text"
                          className="v01-text-input"
                          value={val}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setIndepTypedMap((p) => ({ ...p, [q.id]: nextVal }));
                            setIndepTypedResults((p) => ({ ...p, [q.id]: null }));
                          }}
                          placeholder="Type your answer…"
                          aria-label={q.prompt}
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={!val.trim()}
                          onClick={() => {
                            clearSkipped('practise');
                            const ok = (q.acceptedAnswers || []).some((ans) => normalise(ans) === normalise(val));
                            setIndepTypedResults((p) => ({ ...p, [q.id]: ok ? 'ok' : 'retry' }));
                            playSound(ok ? 'correct' : 'retry', soundEnabled);
                            if (!ok) {
                              onRecordMistake?.({
                                id: `${lesson.id}-${q.id}`,
                                topicId: lesson.id,
                                lessonCode: lesson.code,
                                lessonTitle: lesson.title,
                                source: `${lesson.code} Practice`,
                                prompt: q.prompt,
                                wrongAnswer: val.trim(),
                                correctAnswer: q.acceptedAnswers[0],
                                inputType: 'text',
                                acceptedAnswers: q.acceptedAnswers,
                                hint: q.hint,
                                explanation: q.wrongFeedbackText || q.correctFeedback,
                              });
                            }
                          }}
                        >
                          Check
                        </Button>
                      </div>
                      {res ? (
                        <div className={`v01-feedback ${res === 'ok' ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                          {res === 'ok' ? q.correctFeedback : q.wrongFeedbackText}
                        </div>
                      ) : null}
                    </div>
                  );
                }

                const pick = indepPicks[q.id];
                const ok = pick === q.answer;
                const colsClass = q.options.some((o) => o.length > 26) ? 'is-2' : 'is-4';
                return (
                  <div key={q.id} className="v01-q-card">
                    <div className="v01-q-head">
                      <span className="v01-kicker">{idx + 1}. {q.level} · {q.format}</span>
                      <Button
                        variant={isClipActive(`${lesson.code}-${q.id}`) ? 'accent' : 'outline'}
                        size="sm"
                        disabled={!soundEnabled}
                        onClick={() => triggerClip(q.prompt, `${lesson.code}-${q.id}`)}
                        aria-pressed={isClipActive(`${lesson.code}-${q.id}`)}
                      >
                        {renderAudioIcon(`${lesson.code}-${q.id}`, 14)}
                        <span>Listen</span>
                      </Button>
                    </div>
                    <p className="v01-q-prompt">{renderFormattedPrompt(q.prompt)}</p>
                    <div className={`v01-opt-row ${colsClass}`}>
                      {q.options.map((opt, optIdx) => {
                        const isThis = pick === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            className={`v01-opt-btn ${isThis ? (opt === q.answer ? 'is-right' : 'is-wrong') : ''}`}
                            onClick={() => {
                              clearSkipped('practise');
                              setIndepPicks((p) => ({ ...p, [q.id]: opt }));
                              const right = opt === q.answer;
                              playSound(right ? 'correct' : 'retry', soundEnabled);
                              if (!right) {
                                onRecordMistake?.({
                                  id: `${lesson.id}-${q.id}`,
                                  topicId: lesson.id,
                                  lessonCode: lesson.code,
                                  lessonTitle: lesson.title,
                                  source: `${lesson.code} Practice`,
                                  prompt: q.prompt,
                                  wrongAnswer: opt,
                                  correctAnswer: q.answer,
                                  options: q.options,
                                  inputType: 'mcq',
                                  hint: q.format,
                                  explanation: q.wrongFeedback?.[opt] || q.correctFeedback,
                                });
                              }
                            }}
                          >
                            <span className="v01-opt-key" aria-hidden="true">
                              {isThis ? (opt === q.answer ? '✓' : '↻') : OPT_KEYS[optIdx] || optIdx + 1}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {pick ? (
                      <div className={`v01-feedback ${ok ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                        {ok ? q.correctFeedback : q.wrongFeedback?.[pick]}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      ) : null}

      {/* ===== PHASE 5: REMEMBER ===== */}
      {phase.id === 'remember' ? (
        <div className="v01-phase-stack">
          <Card padding="md" className="v2-summary-pinboard">
            <Badge tone="brand">Quick Summary</Badge>
            <h2 className="v01-h2" style={{ marginTop: 8 }}>Key points to remember</h2>
            <ul className="v01-summary-list">
              {lesson.remember.summary.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </Card>

          <Card padding="md">
            <h2 className="v01-h2">Common mistakes to avoid</h2>
            <div className="v01-mistake-stack">
              {lesson.remember.mistakes.map((m) => (
                <div key={m.wrong} className="v01-mistake-card">
                  <div className="v01-two-col">
                    <div className="v01-compare is-bad">
                      <strong>✗ Avoid</strong>
                      <p>{m.wrong}</p>
                    </div>
                    <div className="v01-compare is-good">
                      <strong>✓ Better</strong>
                      <p>{m.right}</p>
                    </div>
                  </div>
                  <p className="v01-why" style={{ marginTop: 8 }}>Why: {m.why}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="md">
            <Badge tone="accent">Typed Spelling Recall</Badge>
            <h2 className="v01-h2" style={{ marginTop: 8 }}>Listen &amp; spell {lesson.remember.spelling.length} key words</h2>
            <div className="v01-q-stack">
              {lesson.remember.spelling.map((sp) => {
                const val = spellingInputs[sp.id] || '';
                const res = spellingChecks[sp.id];
                return (
                  <div key={sp.id} className="v01-q-card">
                    <div className="v01-q-head">
                      <span className="v01-q-prompt" style={{ margin: 0 }}>{sp.sentence}</span>
                      <Button
                        variant={isClipActive(`${lesson.code}-spell-${sp.id}`) ? 'accent' : 'outline'}
                        size="sm"
                        disabled={!soundEnabled}
                        onClick={() => triggerClip(sp.word, `${lesson.code}-spell-${sp.id}`)}
                        aria-pressed={isClipActive(`${lesson.code}-spell-${sp.id}`)}
                      >
                        {renderAudioIcon(`${lesson.code}-spell-${sp.id}`, 14)}
                        <span>Hear Word</span>
                      </Button>
                    </div>
                    <div className="v01-input-row">
                      <input
                        type="text"
                        className="v01-text-input"
                        value={val}
                        onChange={(e) => {
                          setSpellingInputs((p) => ({ ...p, [sp.id]: e.target.value }));
                          setSpellingChecks((p) => ({ ...p, [sp.id]: null }));
                        }}
                        placeholder="Type the exact spelling…"
                        aria-label={`Spell word for: ${sp.sentence}`}
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!val.trim()}
                        onClick={() => {
                          clearSkipped('remember');
                          const ok = normalise(val) === normalise(sp.word);
                          setSpellingChecks((p) => ({ ...p, [sp.id]: ok ? 'ok' : 'retry' }));
                          playSound(ok ? 'correct' : 'retry', soundEnabled);
                          if (!ok) {
                            onRecordMistake?.({
                              id: `${lesson.id}-${sp.id}`,
                              topicId: lesson.id,
                              lessonCode: lesson.code,
                              lessonTitle: lesson.title,
                              source: `${lesson.code} Spelling`,
                              prompt: `Spell the missing word: ${sp.sentence}`,
                              wrongAnswer: val.trim(),
                              correctAnswer: sp.word,
                              inputType: 'text',
                              acceptedAnswers: [normalise(sp.word)],
                              hint: sp.hint,
                              explanation: `Exact spelling: "${sp.word}". ${sp.hint}`,
                            });
                          }
                        }}
                      >
                        Check
                      </Button>
                    </div>
                    {res === 'ok' ? (
                      <div className="v01-feedback is-right">✓ Exact spelling: <strong>{sp.word}</strong></div>
                    ) : res === 'retry' ? (
                      <div className="v01-feedback is-wrong">Try again! {sp.hint}</div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card padding="md">
            <div className="v01-story-top">
              <h2 className="v01-h2" style={{ margin: 0 }}>Curated Word Bank ({lesson.remember.wordBank.length} entries)</h2>
              <span className="v01-meta-time">Tap Save to pin words to My Word Book</span>
            </div>
            <div className="v01-table-wrap">
              <table className="v01-table v01-responsive-table">
                <thead>
                  <tr>
                    <th>Word</th>
                    <th>Meaning</th>
                    {isV01Bank ? (
                      <>
                        <th>Similar (=)</th>
                        <th>Opposite (↔)</th>
                      </>
                    ) : (
                      <th>Key Link / Clue</th>
                    )}
                    <th>Example</th>
                    <th>Word Book</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.remember.wordBank.map((w, wIdx) => {
                    const wbId = `${lesson.id}-wb-${wIdx + 1}`;
                    const saved = wordBookBookmarks.includes(wbId);
                    return (
                      <tr key={w.word}>
                        <td data-label="Word"><strong>{w.word}</strong></td>
                        <td data-label="Meaning">{w.meaning}</td>
                        {isV01Bank ? (
                          <>
                            <td data-label="Similar (=)">{w.synonym}</td>
                            <td data-label="Opposite (↔)">{w.antonym}</td>
                          </>
                        ) : (
                          <td data-label="Key Link / Clue">{w.related}</td>
                        )}
                        <td data-label="Example">{w.sentence}</td>
                        <td data-label="Word Book">
                          <Button
                            variant={saved ? 'accent' : 'outline'}
                            size="sm"
                            onClick={() => {
                              playSound('tap', soundEnabled);
                              onToggleBookmark?.(wbId);
                            }}
                            aria-pressed={saved}
                          >
                            <Icon name="bookmark" size={14} />
                            <span>{saved ? 'Saved' : 'Save'}</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card padding="md">
            <h2 className="v01-h2">Quick Revision Flips</h2>
            <div className="v01-q-stack">
              {lesson.remember.flips.map((fl) => {
                const pick = flipPicks[fl.id];
                const ok = pick === fl.answer;
                const choices = fl.options || ['synonym', 'antonym'];
                return (
                  <div key={fl.id} className="v01-flip-row">
                    <div className="v01-flip-pair">
                      {fl.prompt ? (
                        <strong>{fl.prompt}</strong>
                      ) : (
                        <><strong>{fl.left}</strong> &amp; <strong>{fl.right}</strong></>
                      )}
                    </div>
                    <div className="v01-flip-btns">
                      {choices.map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          className={`v01-opt-btn ${pick === choice ? (choice === fl.answer ? 'is-right' : 'is-wrong') : ''}`}
                          onClick={() => {
                            clearSkipped('remember');
                            setFlipPicks((p) => ({ ...p, [fl.id]: choice }));
                            playSound(choice === fl.answer ? 'correct' : 'retry', soundEnabled);
                          }}
                        >
                          {fl.options
                            ? choice
                            : choice === 'synonym'
                            ? '= Synonym'
                            : '↔ Antonym'}
                        </button>
                      ))}
                    </div>
                    {pick ? (
                      <div className={`v01-feedback ${ok ? 'is-right' : 'is-wrong'}`} style={{ width: '100%' }}>
                        {ok ? `✓ ${fl.explain}` : `Not quite — ${fl.explain}`}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      ) : null}

      {/* ===== PHASE 6: SHOW WHAT YOU KNOW ===== */}
      {phase.id === 'assess' ? (
        <div className="v01-phase-stack">
          <Card padding="md">
            <div className="v01-story-top">
              <div>
                <Badge tone="brand">Phase 6 · Fresh Unseen Check</Badge>
                <h2 className="v01-h2" style={{ marginTop: 8 }}>Show What You Know ({lesson.assess.length} Questions)</h2>
                <p className="v01-body" style={{ margin: '4px 0 0' }}>
                  These {lesson.assess.length} items test brand-new words and sentences not repeated from Phases 1–5. Answer all {lesson.assess.length}, then check your feedback.
                </p>
              </div>
              <span className="v01-meta-time">{answeredAssessCount} / {lesson.assess.length} answered</span>
            </div>

            <div className="v01-q-stack" style={{ marginTop: 16 }}>
              {lesson.assess.map((q, idx) => {
                const raw = assessAnswers[q.id] || '';
                const rowInfo = assessRows[idx];
                const prevPassage = idx > 0 ? lesson.assess[idx - 1].passage : null;
                const showPassageCard = q.passage && q.passage !== prevPassage;
                const colsClass = (q.options || []).some((o) => o.length > 26) ? 'is-2' : 'is-4';

                return (
                  <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {showPassageCard ? (
                      <div className="v01-note-box" style={{ margin: 0 }}>
                        <strong>{q.passageTitle || 'Mini-Passage'}:</strong> {q.passage}
                      </div>
                    ) : null}
                    <div className="v01-q-card">
                      <div className="v01-q-head">
                        <span className="v01-kicker">Q{idx + 1} · {q.kind} · {q.format}</span>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <Button
                            variant={isClipActive(`${lesson.code}-${q.id}`) ? 'accent' : 'outline'}
                            size="sm"
                            disabled={!soundEnabled}
                            onClick={() => triggerClip(q.prompt, `${lesson.code}-${q.id}`)}
                            aria-pressed={isClipActive(`${lesson.code}-${q.id}`)}
                          >
                            {renderAudioIcon(`${lesson.code}-${q.id}`, 14)}
                            <span>Listen</span>
                          </Button>
                          {assessSubmitted ? (
                            <Badge tone={rowInfo.ok ? 'success' : 'accent'}>
                              {rowInfo.ok ? 'Correct' : 'Review'}
                            </Badge>
                          ) : null}
                        </div>
                      </div>
                      <p className="v01-q-prompt">{renderFormattedPrompt(q.prompt)}</p>

                      {q.inputType === 'text' ? (
                        <input
                          type="text"
                          className="v01-text-input"
                          disabled={assessSubmitted}
                          value={raw}
                          onChange={(e) => {
                            clearSkipped('assess');
                            const val = e.target.value;
                            setAssessAnswers((p) => ({ ...p, [q.id]: val }));
                          }}
                          placeholder="Type your exact answer…"
                          aria-label={q.prompt}
                        />
                      ) : (
                        <div className={`v01-opt-row ${colsClass}`}>
                          {q.options.map((opt, optIdx) => {
                            const picked = raw === opt;
                            const cls = assessSubmitted
                              ? opt === q.answer
                                ? 'is-right'
                                : picked
                                ? 'is-wrong'
                                : ''
                              : picked
                              ? 'is-picked'
                              : '';
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={assessSubmitted}
                                className={`v01-opt-btn ${cls}`}
                                onClick={() => {
                                  clearSkipped('assess');
                                  playSound('tap', soundEnabled);
                                  setAssessAnswers((p) => ({ ...p, [q.id]: opt }));
                                }}
                              >
                                <span className="v01-opt-key" aria-hidden="true">
                                  {assessSubmitted && opt === q.answer
                                    ? '✓'
                                    : assessSubmitted && picked && opt !== q.answer
                                    ? '↻'
                                    : OPT_KEYS[optIdx] || optIdx + 1}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {assessSubmitted ? (
                        <div className={`v01-feedback ${rowInfo.ok ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                          {rowInfo.ok
                            ? q.correctFeedback
                            : q.inputType === 'text'
                            ? `You wrote "${raw}". ${q.wrongFeedbackText} Expected answer: "${q.acceptedAnswers[0]}".`
                            : `${q.wrongFeedback?.[raw] || ''} Correct answer: "${q.answer}".`}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            {!assessSubmitted ? (
              <div className="v01-submit-bar">
                <Button
                  variant="primary"
                  size="lg"
                  disabled={answeredAssessCount < lesson.assess.length}
                  onClick={handleSubmitAssess}
                >
                  <Icon name="check-circle" size={18} />
                  <span>Check My Answers</span>
                </Button>
              </div>
            ) : (
              <div className="v01-results-panel">
                <div className="v01-progress-triad">
                  <div className="v01-triad-item">
                    <small>Lesson Completion</small>
                    <strong>
                      {phaseSummary.allCompleted || isLessonMarkedComplete
                        ? 'Completed'
                        : `Incomplete (${phaseSummary.completedCount}/${lesson.phases.length} phases)`}
                    </strong>
                  </div>
                  <div className="v01-triad-item">
                    <small>Today’s Performance</small>
                    <strong>{score}/{lesson.assess.length} · {perf.band}</strong>
                  </div>
                  <div className="v01-triad-item">
                    <small>Later Retention</small>
                    <strong>{retention.status}</strong>
                  </div>
                </div>

                {!phaseSummary.allCompleted && !isLessonMarkedComplete ? (
                  <div className="v01-safety-box" style={{ marginTop: 0 }}>
                    <Icon name="info" size={18} />
                    <div>
                      <strong>Finish skipped phases to complete this lesson:</strong>{' '}
                      {lesson.phases
                        .filter((p) => phaseSummary.statuses[p.id] !== PHASE_STATUS.COMPLETED)
                        .map((p) => `${p.num}. ${p.label}`)
                        .join(', ')}
                      .
                    </div>
                  </div>
                ) : null}

                <div className={`v01-feedback is-${perf.tone === 'success' ? 'right' : 'wrong'}`}>
                  <strong>Performance &amp; Next Step:</strong> {perf.message}
                  <br />
                  <span>{retention.note}</span>
                </div>

                <div className="v01-result-actions">
                  {score < lesson.assess.length ? (
                    <Button variant="outline" size="sm" onClick={() => goPhase(1)}>
                      Review Rules (Understand)
                    </Button>
                  ) : null}
                  {nonTrapMisses > 0 || score <= 4 ? (
                    <Button variant="outline" size="sm" onClick={() => goPhase(3)}>
                      Play {lesson.practise.gameTitle} Again
                    </Button>
                  ) : null}
                  <Button variant="outline" size="sm" onClick={resetAssess}>
                    Try Check Again
                  </Button>
                  {onOpenRevision ? (
                    <Button variant="outline" size="sm" onClick={onOpenRevision}>
                      Word Book &amp; Retention Hub
                    </Button>
                  ) : null}
                  {hasNextLesson && onNextLesson ? (
                    <Button variant="primary" size="sm" onClick={onNextLesson}>
                      Next Lesson →
                    </Button>
                  ) : (
                    <Button variant="primary" size="sm" onClick={onOpenPractice}>
                      More Practice Sets →
                    </Button>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {/* Phase Footer Pager */}
      <div className="v01-pager">
        <Button variant="outline" disabled={phaseIdx === 0} onClick={() => goPhase(Math.max(0, phaseIdx - 1))}>
          <Icon name="back" size={16} />
          <span>{phaseIdx > 0 ? lesson.phases[phaseIdx - 1].label : 'Start'}</span>
        </Button>

        <span className="v01-meta-time">Phase {phaseIdx + 1} of {lesson.phases.length}</span>

        {phaseIdx < lesson.phases.length - 1 ? (
          <Button variant="primary" onClick={() => goPhase(phaseIdx + 1)}>
            <span>
              {getPhaseProgressDetail(lesson, currentStateSnapshot, phase.id).done
                ? `Next: ${lesson.phases[phaseIdx + 1].label}`
                : getPhaseProgressDetail(lesson, currentStateSnapshot, phase.id).partial
                ? `Continue to ${lesson.phases[phaseIdx + 1].label}`
                : `Skip to ${lesson.phases[phaseIdx + 1].label}`}
            </span>
            <Icon name="next" size={16} />
          </Button>
        ) : (
          <Button variant="outline" onClick={onBackToLessons}>
            <span>Back to All Lessons</span>
          </Button>
        )}
      </div>
    </div>
  );
}
