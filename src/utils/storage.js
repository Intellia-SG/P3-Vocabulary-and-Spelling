const STORAGE_KEY = 'intellia-vocab-spelling-12-v1';

const DEFAULT_PROGRESS = {
  stage: 'welcome',
  hero: 'leo',
  maxStageIndex: 0,
  completedLessons: [],
  solvedPracticeIds: [],
  bestScore: null,
  soundEnabled: true,
  writingDraft: '',
  writingChecklist: [],
};

export function loadProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return { ...DEFAULT_PROGRESS };
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      solvedPracticeIds: Array.isArray(parsed.solvedPracticeIds) ? parsed.solvedPracticeIds : [],
      writingChecklist: Array.isArray(parsed.writingChecklist) ? parsed.writingChecklist : [],
      writingDraft: typeof parsed.writingDraft === 'string' ? parsed.writingDraft : '',
      hero: parsed.hero === 'mei' ? 'mei' : 'leo',
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(next) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function resetProgress(keepBestScore = true) {
  const prev = loadProgress();
  const next = {
    ...DEFAULT_PROGRESS,
    bestScore: keepBestScore ? prev.bestScore : null,
    soundEnabled: prev.soundEnabled,
  };
  saveProgress(next);
  return next;
}
