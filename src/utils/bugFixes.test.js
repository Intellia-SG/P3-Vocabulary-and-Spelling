import { describe, it, expect, beforeEach, vi } from 'vitest';
import { V01_LESSON } from '../data/curriculumLessons';
import {
  PHASE_STATUS,
  computeSkippedOnNavigate,
  formatPhaseProgressLabel,
  getLessonPhaseSummary,
  getPhaseStatus,
} from './lessonProgress';
import {
  STORAGE_KEY_V2,
  createDefaultProgress,
  loadProgress,
  normalizeProgress,
  resetProgress,
  saveProgress,
} from './storage';
import { playAudioFile, stopNarration, subscribeAudioState } from './sound';

describe('Issue 1 regression: honest phase completion & skip tracking', () => {
  it('never marks unstarted or skipped phases as completed when jumping forward', () => {
    const initial = { phaseIdx: 0, visitedPhases: ['discover'], seenBeats: [0] };
    expect(getPhaseStatus(V01_LESSON, initial, 'discover')).toBe(PHASE_STATUS.IN_PROGRESS);
    expect(getPhaseStatus(V01_LESSON, initial, 'understand')).toBe(PHASE_STATUS.NOT_STARTED);
    expect(getPhaseStatus(V01_LESSON, initial, 'practise')).toBe(PHASE_STATUS.NOT_STARTED);

    // Jump straight from Phase 1 (0) to Phase 4 (3) without doing Phases 1-3
    const skippedPhases = computeSkippedOnNavigate(V01_LESSON, initial, 0, 3);
    expect(skippedPhases).toEqual(['discover', 'understand', 'learn']);

    const afterJump = {
      ...initial,
      phaseIdx: 3,
      visitedPhases: ['discover', 'practise'],
      skippedPhases,
    };

    const summary = getLessonPhaseSummary(V01_LESSON, afterJump);
    expect(summary.statuses.discover).toBe(PHASE_STATUS.SKIPPED);
    expect(summary.statuses.understand).toBe(PHASE_STATUS.SKIPPED);
    expect(summary.statuses.learn).toBe(PHASE_STATUS.SKIPPED);
    expect(summary.statuses.practise).toBe(PHASE_STATUS.IN_PROGRESS);
    expect(summary.statuses.remember).toBe(PHASE_STATUS.NOT_STARTED);
    expect(summary.statuses.assess).toBe(PHASE_STATUS.NOT_STARTED);
    expect(summary.completedCount).toBe(0);
    expect(summary.skippedCount).toBe(3);
    expect(summary.allCompleted).toBe(false);
    expect(formatPhaseProgressLabel(summary, V01_LESSON, 3)).toContain('0 / 6 complete');
    expect(formatPhaseProgressLabel(summary, V01_LESSON, 3)).toContain('3 skipped');
  });

  it('distinguishes partial progress (In Progress) from skipped and does not mark backward navigation as skipped', () => {
    const partialDiscover = {
      phaseIdx: 0,
      visitedPhases: ['discover'],
      seenBeats: [0, 1],
      checkpointPick: null,
    };
    const afterNext = computeSkippedOnNavigate(V01_LESSON, partialDiscover, 0, 1);
    expect(afterNext).toEqual([]);
    expect(getPhaseStatus(V01_LESSON, { ...partialDiscover, skippedPhases: afterNext }, 'discover')).toBe(
      PHASE_STATUS.IN_PROGRESS
    );

    // Jumping backwards from Phase 4 (3) to Phase 1 (0) marks nothing newly skipped
    const backwardSkipped = computeSkippedOnNavigate(V01_LESSON, { skippedPhases: ['understand'] }, 3, 0);
    expect(backwardSkipped).toEqual(['understand']);
  });

  it('only marks a phase and the whole lesson Completed when all required activities finish', () => {
    const allBeatIndices = V01_LESSON.discover.beats.map((_, i) => i);
    const allExIds = V01_LESSON.learn.workedExamples.map((ex) => ex.id);
    const guidedPicks = Object.fromEntries(V01_LESSON.learn.guided.map((q) => [q.id, q.answer]));
    const indepPicks = Object.fromEntries(
      V01_LESSON.practise.independent.filter((q) => q.inputType !== 'text').map((q) => [q.id, q.answer])
    );
    const indepTypedResults = Object.fromEntries(
      V01_LESSON.practise.independent.filter((q) => q.inputType === 'text').map((q) => [q.id, 'ok'])
    );
    const spellingChecks = Object.fromEntries(V01_LESSON.remember.spelling.map((sp) => [sp.id, 'ok']));
    const flipPicks = Object.fromEntries(V01_LESSON.remember.flips.map((fl) => [fl.id, fl.answer]));

    const completeState = {
      visitedPhases: V01_LESSON.phases.map((p) => p.id),
      skippedPhases: [],
      seenBeats: allBeatIndices,
      checkpointPick: V01_LESSON.discover.checkpoint.answer,
      understandConfirmed: true,
      seenExamples: allExIds,
      guidedPicks,
      gameDone: true,
      indepPicks,
      indepTypedResults,
      spellingChecks,
      flipPicks,
      assessSubmitted: true,
    };

    const summary = getLessonPhaseSummary(V01_LESSON, completeState);
    expect(summary.completedCount).toBe(6);
    expect(summary.skippedCount).toBe(0);
    expect(summary.allCompleted).toBe(true);
    expect(formatPhaseProgressLabel(summary, V01_LESSON, 5)).toBe('6 / 6 phases complete');

    // Submitting Phase 6 alone while Phases 1-5 were skipped must NOT mark allCompleted
    const onlyAssessDone = {
      ...completeState,
      seenBeats: [0],
      checkpointPick: null,
      understandConfirmed: false,
      seenExamples: [],
      guidedPicks: {},
      gameDone: false,
      indepPicks: {},
      indepTypedResults: {},
      spellingChecks: {},
      flipPicks: {},
      skippedPhases: ['discover', 'understand', 'learn', 'practise', 'remember'],
    };
    const partialSummary = getLessonPhaseSummary(V01_LESSON, onlyAssessDone);
    expect(partialSummary.completedCount).toBe(1);
    expect(partialSummary.skippedCount).toBe(5);
    expect(partialSummary.allCompleted).toBe(false);
  });

  it('preserves pre-fix legacy completedLessons cleanly without phase metadata', () => {
    const legacy = getLessonPhaseSummary(V01_LESSON, {}, { legacyCompleted: true });
    expect(legacy.completedCount).toBe(6);
    expect(legacy.hasAnyMeta).toBe(false);
  });
});

describe('Issue 2 regression: persistent scene audio preference & zero overlap', () => {
  const createdAudios = [];

  beforeEach(() => {
    createdAudios.length = 0;
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    class MockAudio {
      constructor() {
        this.src = '';
        this.paused = false;
        this.currentTime = 0;
        this.onended = null;
        this.onerror = null;
        this.pause = vi.fn(() => {
          this.paused = true;
        });
        this.play = vi.fn(() => Promise.resolve());
        createdAudios.push(this);
      }
    }
    globalThis.Audio = MockAudio;
    stopNarration();
  });

  it('defaults sceneAutoPlay to false, persists updates, and resets safely', () => {
    expect(createDefaultProgress().sceneAutoPlay).toBe(false);
    expect(normalizeProgress({}).sceneAutoPlay).toBe(false);

    saveProgress({ ...createDefaultProgress(), sceneAutoPlay: true, completedLessons: ['synonyms-antonyms'] });
    const loaded = loadProgress();
    expect(loaded.sceneAutoPlay).toBe(true);
    expect(loaded.completedLessons).toEqual(['synonyms-antonyms']);
    expect(window.localStorage.getItem(STORAGE_KEY_V2)).toContain('"sceneAutoPlay":true');

    const cleared = resetProgress(false);
    expect(cleared.sceneAutoPlay).toBe(false);
  });

  it('stops previous audio before starting next scene and cancels stale promises on rapid switching', async () => {
    const states = [];
    const unsub = subscribeAudioState((s) => states.push(s));

    playAudioFile('./assets/audio/scene1.mp3', 'scene1', true, 'v-01-beat-0');
    const firstAudio = createdAudios[0];
    expect(firstAudio.play).toHaveBeenCalledTimes(1);

    // Rapidly move to scene 2 then scene 3 before scene 1 resolves
    playAudioFile('./assets/audio/scene2.mp3', 'scene2', true, 'v-01-beat-1');
    const secondAudio = createdAudios[1];
    expect(firstAudio.pause).toHaveBeenCalledTimes(1);
    expect(firstAudio.src).toBe('');

    playAudioFile('./assets/audio/scene3.mp3', 'scene3', true, 'v-01-beat-2');
    const thirdAudio = createdAudios[2];
    expect(secondAudio.pause).toHaveBeenCalledTimes(1);
    expect(secondAudio.src).toBe('');

    await Promise.resolve();
    const lastState = states[states.length - 1];
    expect(lastState.playing).toBe(true);
    expect(lastState.url).toBe('v-01-beat-2');

    // Exiting lesson stops active playback cleanly
    stopNarration();
    expect(thirdAudio.pause).toHaveBeenCalledTimes(1);
    expect(states[states.length - 1].playing).toBe(false);
    unsub();
  });
});
