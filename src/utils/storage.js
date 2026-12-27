export const STORAGE_KEY_V1 = 'intellia-vocab-spelling-12-v1';
export const STORAGE_KEY_V2 = 'intellia-vocab-spelling-12-v2';

export function createEmptyExamProgress() {
  return {
    started: false,
    quizIndex: 0,
    answers: {},
    flagged: [],
    lastResult: null,
  };
}

export function createEmptyPracticeProgress() {
  return {
    firstAttemptCorrect: [],
    attemptedIds: [],
  };
}

export function createEmptyChallengeProgress() {
  return {
    builderDone: false,
    scrambleDone: false,
    matchDone: false,
  };
}

export function createDefaultProgress() {
  return {
    schemaVersion: 2,
    stage: 'welcome',
    hero: 'leo',
    maxStageIndex: 0,
    completedLessons: [],
    solvedPracticeIds: [],
    bestScore: null,
    soundEnabled: true,
    sceneAutoPlay: false,
    writingDraft: '',
    writingChecklist: [],
    examProgress: createEmptyExamProgress(),
    recentActivity: [],
    lastActiveDate: null,
    v01Pilot: null,
    lessonStates: {},
    wordBookBookmarks: [],
    wordBookPractised: [],
    mistakeQueue: [],
    practiceProgress: createEmptyPracticeProgress(),
    challengeProgress: createEmptyChallengeProgress(),
  };
}

function safeArray(val) {
  return Array.isArray(val) ? val : [];
}

function safeObject(val) {
  return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

export function appendMistakeEntry(list, item) {
  const safe = safeArray(list);
  if (!item || !item.id) return safe;
  const existingIdx = safe.findIndex((m) => m.id === item.id);
  const now = new Date().toISOString();
  if (existingIdx !== -1) {
    const updated = [...safe];
    const prev = updated[existingIdx];
    updated[existingIdx] = {
      ...prev,
      ...item,
      attempts: (prev.attempts || 1) + 1,
      resolved: false,
      updatedAt: now,
    };
    return updated;
  }
  return [
    {
      attempts: 1,
      fixedCount: 0,
      resolved: false,
      createdAt: now,
      updatedAt: now,
      ...item,
    },
    ...safe,
  ].slice(0, 60);
}

export function markMistakeResolved(list, mistakeId) {
  return safeArray(list).map((m) =>
    m.id === mistakeId
      ? { ...m, resolved: true, fixedCount: (m.fixedCount || 0) + 1, resolvedAt: new Date().toISOString() }
      : m
  );
}

export function normalizeProgress(raw) {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return base;

  const examRaw = safeObject(raw.examProgress);
  const answers = safeObject(examRaw.answers);
  const answerCount = Object.keys(answers).length;

  const rawLessonStates = safeObject(raw.lessonStates);
  const v01Pilot = raw.v01Pilot && typeof raw.v01Pilot === 'object' ? raw.v01Pilot : null;
  const lessonStates = { ...rawLessonStates };
  if (v01Pilot && !lessonStates['synonyms-antonyms']) {
    lessonStates['synonyms-antonyms'] = v01Pilot;
  }

  const practiceRaw = safeObject(raw.practiceProgress);
  const challengeRaw = safeObject(raw.challengeProgress);

  return {
    ...base,
    schemaVersion: 2,
    stage: typeof raw.stage === 'string' ? raw.stage : base.stage,
    hero: raw.hero === 'mei' ? 'mei' : 'leo',
    maxStageIndex: typeof raw.maxStageIndex === 'number' && Number.isFinite(raw.maxStageIndex) ? raw.maxStageIndex : 0,
    completedLessons: [...new Set(safeArray(raw.completedLessons).filter((x) => typeof x === 'string'))],
    solvedPracticeIds: [...new Set(safeArray(raw.solvedPracticeIds).filter((x) => typeof x === 'string'))],
    bestScore: typeof raw.bestScore === 'number' && Number.isFinite(raw.bestScore) ? raw.bestScore : null,
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    sceneAutoPlay: typeof raw.sceneAutoPlay === 'boolean' ? raw.sceneAutoPlay : false,
    writingDraft: typeof raw.writingDraft === 'string' ? raw.writingDraft : '',
    writingChecklist: [...new Set(safeArray(raw.writingChecklist).filter((x) => typeof x === 'string'))],
    examProgress: {
      started: Boolean(examRaw.started || answerCount > 0),
      quizIndex: typeof examRaw.quizIndex === 'number' && examRaw.quizIndex >= 0 ? examRaw.quizIndex : 0,
      answers,
      flagged: [...new Set(safeArray(examRaw.flagged).filter((x) => typeof x === 'string'))],
      lastResult: examRaw.lastResult && typeof examRaw.lastResult === 'object' ? examRaw.lastResult : null,
    },
    recentActivity: safeArray(raw.recentActivity)
      .filter((e) => e && typeof e === 'object' && typeof e.label === 'string')
      .slice(0, 12),
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : null,
    v01Pilot: lessonStates['synonyms-antonyms'] || v01Pilot,
    lessonStates,
    wordBookBookmarks: [...new Set(safeArray(raw.wordBookBookmarks).filter((x) => typeof x === 'string'))],
    wordBookPractised: [...new Set(safeArray(raw.wordBookPractised).filter((x) => typeof x === 'string'))],
    mistakeQueue: safeArray(raw.mistakeQueue)
      .filter((m) => m && typeof m === 'object' && typeof m.id === 'string' && typeof m.prompt === 'string')
      .slice(0, 60),
    practiceProgress: {
      firstAttemptCorrect: [...new Set(safeArray(practiceRaw.firstAttemptCorrect).filter((x) => typeof x === 'string'))],
      attemptedIds: [...new Set(safeArray(practiceRaw.attemptedIds).filter((x) => typeof x === 'string'))],
    },
    challengeProgress: {
      builderDone: Boolean(challengeRaw.builderDone),
      scrambleDone: Boolean(challengeRaw.scrambleDone),
      matchDone: Boolean(challengeRaw.matchDone),
    },
  };
}

export function migrateV1ToV2(v1) {
  return normalizeProgress({
    ...createDefaultProgress(),
    ...v1,
    schemaVersion: 2,
    stage: v1?.stage || 'welcome',
  });
}

export function appendActivity(list, entry) {
  const safe = safeArray(list);
  const next = [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      at: new Date().toISOString(),
      ...entry,
    },
    ...safe,
  ];
  return next.slice(0, 12);
}

export function loadProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return createDefaultProgress();
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      return normalizeProgress(JSON.parse(rawV2));
    }
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = migrateV1ToV2(JSON.parse(rawV1));
      saveProgress(migrated);
      return migrated;
    }
    return createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(next) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(normalizeProgress(next)));
    return true;
  } catch {
    return false;
  }
}

export function resetProgress(keepBestScore = false) {
  const prev = loadProgress();
  const next = {
    ...createDefaultProgress(),
    bestScore: keepBestScore ? prev.bestScore : null,
    soundEnabled: prev.soundEnabled,
    sceneAutoPlay: false,
  };
  saveProgress(next);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY_V1);
    }
  } catch {
    // ignore
  }
  return next;
}
