import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildShuffledOptionsMap,
  checkAnswer,
  checkOrderedTokens,
  createEmptyAnswersMap,
  normaliseText,
  scoreAssessment,
} from './quizLogic';
import { ASSESSMENT_ITEMS, WRITING_PERFORMANCE_TASK } from '../data/assessmentData';
import { PRACTICE_ITEMS, PRACTICE_WORLDS } from '../data/practiceData';
import { LESSONS } from '../data/lessonsData';
import { CHALLENGE_ROUNDS } from '../data/challengeData';
import { CORE_TOPICS } from '../data/moduleMeta';

describe('Primary 3 Vocabulary & Spelling quizLogic', () => {
  it('scores a perfect 12/12 exam across all 12 vocabulary and spelling topics', () => {
    const answers = {};
    ASSESSMENT_ITEMS.forEach((q) => {
      answers[q.id] = q.answer;
    });
    const res = scoreAssessment(ASSESSMENT_ITEMS, answers);
    expect(res.total).toBe(12);
    expect(res.correct).toBe(12);
    expect(res.wrong).toBe(0);
    expect(res.percentage).toBe(100);
    expect(Object.keys(res.byTopic)).toHaveLength(12);
  });

  it('scores 0/12 when every answer is wrong and resets cleanly on retry', () => {
    const answers = {};
    ASSESSMENT_ITEMS.forEach((q) => {
      answers[q.id] = q.options.find((o) => o !== q.answer);
    });
    expect(scoreAssessment(ASSESSMENT_ITEMS, answers).correct).toBe(0);
    expect(scoreAssessment(ASSESSMENT_ITEMS, createEmptyAnswersMap()).correct).toBe(0);
  });

  it('validates mixed scores, shuffled options, and ordered tiles', () => {
    const answers = {};
    ASSESSMENT_ITEMS.forEach((q, idx) => {
      answers[q.id] = idx % 2 === 0 ? q.answer : q.options.find((o) => o !== q.answer);
    });
    const mixed = scoreAssessment(ASSESSMENT_ITEMS, answers);
    expect(mixed.correct).toBe(6);
    expect(mixed.wrong).toBe(6);
    expect(mixed.percentage).toBe(50);

    const map = buildShuffledOptionsMap(ASSESSMENT_ITEMS, () => 0.3);
    for (const q of ASSESSMENT_ITEMS) {
      expect([...map[q.id]].sort()).toEqual([...q.options].sort());
      expect(checkAnswer(q, q.answer)).toBe(true);
    }

    expect(checkOrderedTokens(['Mei', 'reads.'], ['Mei', 'reads.'])).toBe(true);
    expect(checkOrderedTokens(['reads.', 'Mei'], ['Mei', 'reads.'])).toBe(false);
    expect(normaliseText('  Hello   world  ')).toBe('hello world');
  });
});

describe('V-01 to V-12 curriculum and asset integrity', () => {
  it('contains 12 complete lessons, 12 practice sets (60 unique Qs), challenge rounds, and bonus writing task', () => {
    expect(CORE_TOPICS).toHaveLength(12);
    expect(LESSONS).toHaveLength(12);
    expect(PRACTICE_WORLDS).toHaveLength(12);
    expect(PRACTICE_ITEMS).toHaveLength(60);
    expect(CHALLENGE_ROUNDS.length).toBeGreaterThanOrEqual(6);
    expect(WRITING_PERFORMANCE_TASK.checklist.length).toBeGreaterThanOrEqual(5);

    const lessonIds = new Set();
    for (const lesson of LESSONS) {
      expect(lessonIds.has(lesson.id)).toBe(false);
      lessonIds.add(lesson.id);
      expect(lesson.code).toMatch(/^V-(0[1-9]|1[0-2])$/);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.sections).toHaveLength(2);
      expect(lesson.mistakes.length).toBeGreaterThanOrEqual(3);
      expect(lesson.quickChecks).toHaveLength(2);
      for (const qc of lesson.quickChecks) {
        expect(qc.options).toContain(qc.answer);
        expect(qc.hint.length).toBeGreaterThan(5);
        expect(qc.explanation.length).toBeGreaterThan(5);
      }
      expect(lesson.summary.length).toBeGreaterThanOrEqual(3);
    }

    const qIds = new Set();
    for (const w of PRACTICE_WORLDS) {
      expect(w.questions).toHaveLength(5);
      for (const q of w.questions) {
        expect(qIds.has(q.id)).toBe(false);
        qIds.add(q.id);
        expect(q.options).toContain(q.answer);
        expect(q.hint.length).toBeGreaterThan(5);
        expect(q.explanation.length).toBeGreaterThan(5);
      }
    }

    for (const ch of CHALLENGE_ROUNDS) {
      expect([...ch.pool].sort()).toEqual([...ch.expected].sort());
    }
  });

  it('verifies every bundled image asset exists on disk', () => {
    const pub = path.resolve(process.cwd(), 'public');
    const images = [
      'hero-writing.jpg',
      'writing-desk-scene.jpg',
      'routine-scene.jpg',
      'park-scene.jpg',
      'picnic-scene.jpg',
      'market-scene.jpg',
      'classroom-scene.jpg',
      'pronouns-scene.jpg',
      'compare-scene.jpg',
      'prepositions-scene.jpg',
      'intellia-360-logo.png',
    ];
    for (const img of images) {
      const ip = path.join(pub, 'assets', img);
      expect(fs.existsSync(ip), `Missing ${ip}`).toBe(true);
      expect(fs.statSync(ip).size).toBeGreaterThan(10000);
    }
  });
});
