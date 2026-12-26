import { describe, it, expect, beforeEach } from 'vitest';
import { V01_LESSON, LESSON_BY_ID, evaluateLessonRetention } from '../data/curriculumLessons';
import { getMasteryModelState } from '../pages/RevisionPage';
import {
  DEFAULT_PROGRESS,
  appendMistakeEntry,
  loadProgress,
  markMistakeResolved,
  saveProgress,
} from './storage';

const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  },
};

describe('Honest mastery model, retention timing, and mistake queue persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('prevents marking Retention complete on the same day and unlocks after 2+ days', () => {
    const t0Iso = '2026-12-20T09:00:00Z';
    const t0Ms = Date.parse(t0Iso);
    const sameDay = evaluateLessonRetention(t0Iso, null, t0Ms + 2 * 60 * 60 * 1000);
    expect(sameDay.canCheckNow).toBe(false);
    expect(sameDay.status).toBe('Due in 2+ days (Locked today)');

    const dayTwo = evaluateLessonRetention(t0Iso, null, t0Ms + 49 * 60 * 60 * 1000);
    expect(dayTwo.canCheckNow).toBe(true);
    expect(dayTwo.status).toBe('Ready for Retention Check');

    const retainedIso = new Date(t0Ms + 50 * 60 * 60 * 1000).toISOString();
    const retained = evaluateLessonRetention(t0Iso, retainedIso, t0Ms + 50 * 60 * 60 * 1000);
    expect(retained.status).toBe('Retained');
  });

  it('assigns all five honest mastery states accurately based on real data', () => {
    expect(getMasteryModelState(V01_LESSON, {}, []).status).toBe('New');
    expect(getMasteryModelState(V01_LESSON, { phaseIdx: 2 }, []).status).toBe('Learning');

    const nowIso = new Date().toISOString();
    const lowAnswers = Object.fromEntries(V01_LESSON.assess.map((q) => [q.id, 'wrong']));
    expect(
      getMasteryModelState(V01_LESSON, { completedAt: nowIso, assessSubmitted: true, assessAnswers: lowAnswers }, []).status
    ).toBe('Needs Revision');

    const highAnswers = Object.fromEntries(
      V01_LESSON.assess.map((q) => [q.id, q.inputType === 'text' ? q.acceptedAnswers[0] : q.answer])
    );
    expect(
      getMasteryModelState(V01_LESSON, { completedAt: nowIso, assessSubmitted: true, assessAnswers: highAnswers }, []).status
    ).toBe('Confident');

    const pastIso = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    expect(
      getMasteryModelState(
        V01_LESSON,
        { completedAt: pastIso, retainedAt: nowIso, assessSubmitted: true, assessAnswers: highAnswers },
        []
      ).status
    ).toBe('Retained');
  });

  it('captures mistakes without duplicates, resolves them cleanly, and persists v2 lesson states', () => {
    const V07_LESSON = LESSON_BY_ID['contextual-vocabulary'];
    const sampleMistake = {
      id: 'v07-a1',
      topicId: V07_LESSON.id,
      lessonCode: 'V-07',
      lessonTitle: V07_LESSON.title,
      source: 'V-07 Phase 6 Check',
      prompt: 'Example prompt',
      wrongAnswer: 'quiet',
      correctAnswer: 'crowded',
      options: ['quiet', 'crowded'],
      hint: 'Check clue words',
      explanation: 'Full bus means crowded.',
    };

    const q1 = appendMistakeEntry([], sampleMistake);
    const q2 = appendMistakeEntry(q1, { ...sampleMistake, wrongAnswer: 'empty' });
    expect(q2).toHaveLength(1);
    expect(q2[0].attempts).toBe(2);
    expect(q2[0].wrongAnswer).toBe('empty');
    expect(q2[0].resolved).toBe(false);

    const resolved = markMistakeResolved(q2, 'v07-a1');
    expect(resolved[0].resolved).toBe(true);

    saveProgress({
      ...DEFAULT_PROGRESS,
      completedLessons: ['synonyms-antonyms', 'contextual-vocabulary'],
      lessonStates: {
        'contextual-vocabulary': { phaseIdx: 4, completedAt: null },
      },
      wordBookBookmarks: ['contextual-vocabulary-wb-1'],
      mistakeQueue: resolved,
    });

    const loaded = loadProgress();
    expect(loaded.completedLessons).toContain('contextual-vocabulary');
    expect(loaded.lessonStates['contextual-vocabulary'].phaseIdx).toBe(4);
    expect(loaded.wordBookBookmarks).toEqual(['contextual-vocabulary-wb-1']);
    expect(loaded.mistakeQueue[0].resolved).toBe(true);
  });
});
