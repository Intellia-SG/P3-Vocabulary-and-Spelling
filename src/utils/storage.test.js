import { describe, it, expect, beforeEach } from 'vitest';
import {
  STORAGE_KEY_V1,
  STORAGE_KEY_V2,
  appendActivity,
  createDefaultProgress,
  loadProgress,
  migrateV1ToV2,
  normalizeProgress,
  resetProgress,
  saveProgress,
} from './storage';

describe('storage v2 persistence and migration', () => {
  beforeEach(() => {
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
    };
  });

  it('migrates saved v1 progress safely into v2 without data loss', () => {
    const v1 = {
      stage: 'practice',
      hero: 'mei',
      completedLessons: ['synonyms-antonyms', 'synonyms-antonyms', 'compound-words'],
      solvedPracticeIds: ['v01-q1', 'v01-q2'],
      bestScore: 10,
      soundEnabled: false,
      writingDraft: 'Yesterday morning...',
      writingChecklist: ['c1'],
    };
    window.localStorage.setItem(STORAGE_KEY_V1, JSON.stringify(v1));

    const loaded = loadProgress();
    expect(loaded.schemaVersion).toBe(2);
    expect(loaded.hero).toBe('mei');
    expect(loaded.completedLessons).toEqual(['synonyms-antonyms', 'compound-words']);
    expect(loaded.solvedPracticeIds).toEqual(['v01-q1', 'v01-q2']);
    expect(loaded.bestScore).toBe(10);
    expect(loaded.soundEnabled).toBe(false);
    expect(loaded.writingDraft).toBe('Yesterday morning...');
    expect(window.localStorage.getItem(STORAGE_KEY_V2)).toBeTruthy();
  });

  it('persists and restores in-progress assessment answers', () => {
    const next = {
      ...createDefaultProgress(),
      examProgress: {
        started: true,
        quizIndex: 2,
        answers: { 'v-exam-01': 'selfish', 'v-exam-02': 'write' },
        flagged: ['v-exam-02'],
        lastResult: null,
      },
    };
    expect(saveProgress(next)).toBe(true);
    const loaded = loadProgress();
    expect(loaded.examProgress.started).toBe(true);
    expect(loaded.examProgress.quizIndex).toBe(2);
    expect(loaded.examProgress.answers['v-exam-01']).toBe('selfish');
    expect(loaded.examProgress.flagged).toEqual(['v-exam-02']);
  });

  it('recovers gracefully from corrupt JSON and resets hero cleanly', () => {
    window.localStorage.setItem(STORAGE_KEY_V2, '{bad json');
    expect(loadProgress()).toEqual(createDefaultProgress());

    saveProgress({ ...createDefaultProgress(), hero: 'mei', soundEnabled: false, bestScore: 11 });
    const cleared = resetProgress(false);
    expect(cleared.hero).toBe('leo');
    expect(cleared.bestScore).toBeNull();
    expect(cleared.soundEnabled).toBe(false);
  });

  it('caps recent activity log and sanitizes unknown fields', () => {
    let list = [];
    for (let i = 0; i < 16; i += 1) {
      list = appendActivity(list, { label: `Item ${i}`, type: 'lesson' });
    }
    expect(list).toHaveLength(12);
    expect(list[0].label).toBe('Item 15');

    const normalized = normalizeProgress(migrateV1ToV2({ hero: 'invalid', completedLessons: [123, 'a'] }));
    expect(normalized.hero).toBe('leo');
    expect(normalized.completedLessons).toEqual(['a']);
  });
});
