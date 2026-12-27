// Honest phase-level progress tracking for all 12 six-phase lessons.
// Guarantees that skipping or jumping past a phase NEVER displays a green completion tick.
import { normaliseText } from './quizLogic';

export const PHASE_STATUS = {
  NOT_STARTED: 'not-started',
  IN_PROGRESS: 'in-progress',
  SKIPPED: 'skipped',
  COMPLETED: 'completed',
};

function safeArray(val) {
  return Array.isArray(val) ? val : [];
}

function safeObj(val) {
  return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

export function getPhaseProgressDetail(lesson, saved, phaseId) {
  const s = safeObj(saved);

  if (phaseId === 'discover') {
    const beats = safeArray(lesson?.discover?.beats);
    const seenBeats = safeArray(s.seenBeats);
    const hasCheckpoint = Boolean(s.checkpointPick);
    const allBeatsSeen = beats.length === 0 || beats.every((_, i) => seenBeats.includes(i));
    const done = allBeatsSeen && hasCheckpoint;
    const partial = !done && (seenBeats.some((i) => i > 0) || hasCheckpoint);
    return { done, partial };
  }

  if (phaseId === 'understand') {
    const done = Boolean(s.understandConfirmed);
    return { done, partial: false };
  }

  if (phaseId === 'learn') {
    const examples = safeArray(lesson?.learn?.workedExamples);
    const guided = safeArray(lesson?.learn?.guided);
    const seenExamples = safeArray(s.seenExamples);
    const guidedPicks = safeObj(s.guidedPicks);
    const allExamplesSeen = examples.length === 0 || examples.every((ex) => seenExamples.includes(ex.id));
    const answeredGuided = guided.filter((q) => Boolean(guidedPicks[q.id])).length;
    const done = allExamplesSeen && answeredGuided === guided.length;
    const partial = !done && (answeredGuided > 0 || seenExamples.length > 1);
    return { done, partial };
  }

  if (phaseId === 'practise') {
    const indep = safeArray(lesson?.practise?.independent);
    const indepPicks = safeObj(s.indepPicks);
    const indepTypedResults = safeObj(s.indepTypedResults);
    const answeredIndep = indep.filter((q) =>
      q.inputType === 'text'
        ? Boolean(indepTypedResults[q.id] || (q.id === 'ip-6' && s.indepTypedResult))
        : Boolean(indepPicks[q.id])
    ).length;
    const gameDone = Boolean(s.gameDone);
    const gameStarted = Boolean((s.gameIdx || 0) > 0 || s.gamePick || (s.gameScore || 0) > 0);
    const done = gameDone && answeredIndep === indep.length;
    const partial = !done && (gameDone || gameStarted || answeredIndep > 0);
    return { done, partial };
  }

  if (phaseId === 'remember') {
    const spelling = safeArray(lesson?.remember?.spelling);
    const flips = safeArray(lesson?.remember?.flips);
    const spellingChecks = safeObj(s.spellingChecks);
    const flipPicks = safeObj(s.flipPicks);
    const checkedSpelling = spelling.filter((sp) => Boolean(spellingChecks[sp.id])).length;
    const answeredFlips = flips.filter((fl) => Boolean(flipPicks[fl.id])).length;
    const done = checkedSpelling === spelling.length && answeredFlips === flips.length;
    const partial = !done && (checkedSpelling > 0 || answeredFlips > 0);
    return { done, partial };
  }

  if (phaseId === 'assess') {
    const assess = safeArray(lesson?.assess);
    const assessAnswers = safeObj(s.assessAnswers);
    const answeredAssess = assess.filter((q) => String(assessAnswers[q.id] || '').trim().length > 0).length;
    const done = Boolean(s.assessSubmitted);
    const partial = !done && answeredAssess > 0;
    return { done, partial };
  }

  return { done: false, partial: false };
}

export function getPhaseStatus(lesson, saved, phaseId) {
  const s = safeObj(saved);
  const { done, partial } = getPhaseProgressDetail(lesson, s, phaseId);
  if (done) return PHASE_STATUS.COMPLETED;

  const skippedPhases = safeArray(s.skippedPhases);
  if (skippedPhases.includes(phaseId)) return PHASE_STATUS.SKIPPED;

  const visitedPhases = safeArray(s.visitedPhases);
  if (partial || visitedPhases.includes(phaseId)) return PHASE_STATUS.IN_PROGRESS;

  return PHASE_STATUS.NOT_STARTED;
}

export function getLessonPhaseSummary(lesson, saved, { legacyCompleted = false } = {}) {
  const phases = safeArray(lesson?.phases);
  const statuses = {};
  let completedCount = 0;
  let skippedCount = 0;
  let inProgressCount = 0;

  for (const p of phases) {
    const st = getPhaseStatus(lesson, saved, p.id);
    statuses[p.id] = st;
    if (st === PHASE_STATUS.COMPLETED) completedCount += 1;
    else if (st === PHASE_STATUS.SKIPPED) skippedCount += 1;
    else if (st === PHASE_STATUS.IN_PROGRESS) inProgressCount += 1;
  }

  const total = phases.length || 6;
  const allCompleted = completedCount === total;
  const hasAnyMeta =
    safeArray(saved?.visitedPhases).length > 0 ||
    safeArray(saved?.skippedPhases).length > 0 ||
    safeArray(saved?.seenBeats).length > 0 ||
    safeArray(saved?.seenExamples).length > 0 ||
    Boolean(saved?.understandConfirmed);

  // Preserve compatibility with pre-fix localStorage completions that have no phase metadata
  const effectiveCompletedCount = legacyCompleted && !hasAnyMeta ? total : completedCount;
  const hasStarted =
    legacyCompleted ||
    completedCount > 0 ||
    skippedCount > 0 ||
    inProgressCount > 0 ||
    (saved?.phaseIdx || 0) > 0 ||
    Boolean(saved?.checkpointPick) ||
    Object.keys(safeObj(saved?.assessAnswers)).length > 0;

  return {
    statuses,
    total,
    completedCount: effectiveCompletedCount,
    rawCompletedCount: completedCount,
    skippedCount,
    inProgressCount,
    allCompleted,
    hasStarted,
    hasAnyMeta,
  };
}

export function computeSkippedOnNavigate(lesson, saved, fromIdx, toIdx) {
  const phases = safeArray(lesson?.phases);
  const nextSkipped = new Set(safeArray(saved?.skippedPhases));

  // Moving forward: mark any unstarted/untouched phase being left or jumped over as skipped
  if (toIdx > fromIdx) {
    for (let i = fromIdx; i < toIdx; i += 1) {
      const p = phases[i];
      if (!p) continue;
      const { done, partial } = getPhaseProgressDetail(lesson, saved, p.id);
      if (!done && !partial) {
        nextSkipped.add(p.id);
      }
    }
  }

  return [...nextSkipped];
}

export function formatPhaseProgressLabel(summary, lesson, currentPhaseIdx = 0) {
  if (!summary.hasStarted) return 'Not started yet';
  if (summary.allCompleted || (summary.completedCount === summary.total && summary.skippedCount === 0)) {
    return `${summary.total} / ${summary.total} phases complete`;
  }
  const currentLabel = lesson?.phases?.[currentPhaseIdx]?.label || '';
  const skipPart = summary.skippedCount > 0 ? ` · ${summary.skippedCount} skipped` : '';
  return `${summary.completedCount} / ${summary.total} complete${skipPart}${currentLabel ? ` · at ${currentLabel}` : ''}`;
}

export function isAssessItemCorrect(item, rawAnswer) {
  if (!item) return false;
  if (item.inputType === 'text') {
    const norm = normaliseText(String(rawAnswer ?? ''));
    return (item.acceptedAnswers || []).some((ans) => normaliseText(String(ans ?? '')) === norm);
  }
  return rawAnswer === item.answer;
}

export function scoreLessonAssess(lesson, assessAnswers) {
  const assess = safeArray(lesson?.assess);
  const answers = safeObj(assessAnswers);
  let score = 0;
  let traps = 0;
  let nonTrapMisses = 0;

  const rows = assess.map((q) => {
    const raw = answers[q.id];
    const ok = isAssessItemCorrect(q, raw);
    if (ok) {
      score += 1;
    } else if (q.trapType && raw && q.trapType[raw] === 'same-opposite') {
      traps += 1;
    } else if (raw) {
      nonTrapMisses += 1;
    }
    return { q, raw, ok };
  });

  return { score, total: assess.length, traps, nonTrapMisses, rows };
}
