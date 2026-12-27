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
import { isAssessItemCorrect, scoreLessonAssess } from './lessonProgress';
import { ASSESSMENT_ITEMS, WRITING_PERFORMANCE_TASK } from '../data/assessmentData';
import { PRACTICE_ITEMS, PRACTICE_WORLDS } from '../data/practiceData';
import { ALL_LESSONS } from '../data/curriculumLessons';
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
    expect(normaliseText('  It\u2019s  a   \u2018test\u2019  ')).toBe("it's a 'test'");
    expect(normaliseText('  Don\u2019t  ', true)).toBe("Don't");
  });

  it('checks answers case-insensitively by default while respecting caseSensitive and smart quotes', () => {
    expect(checkAnswer({ answer: "don't" }, "  DON\u2019T  ")).toBe(true);
    expect(checkAnswer({ answer: 'Happy', caseSensitive: true }, 'happy')).toBe(false);
    expect(checkAnswer({ answer: 'Happy', caseSensitive: true }, '  Happy ')).toBe(true);
    expect(checkAnswer(null, 'a')).toBe(false);
  });

  it('scores six-phase lesson assessments via shared scoreLessonAssess helper', () => {
    const mockLesson = {
      assess: [
        { id: 'q1', inputType: 'mcq', answer: 'B', trapType: { A: 'same-opposite' } },
        { id: 'q2', inputType: 'text', acceptedAnswers: ["couldn't", 'could not'] },
        { id: 'q3', inputType: 'mcq', answer: 'C' },
      ],
    };
    expect(isAssessItemCorrect(mockLesson.assess[1], "  Couldn\u2019t ")).toBe(true);
    expect(isAssessItemCorrect(mockLesson.assess[1], 'wrong')).toBe(false);

    const res = scoreLessonAssess(mockLesson, { q1: 'A', q2: "COULDN\u2019T" });
    expect(res.score).toBe(1);
    expect(res.total).toBe(3);
    expect(res.traps).toBe(1);
    expect(res.nonTrapMisses).toBe(0);
    expect(res.rows.map((r) => r.ok)).toEqual([false, true, false]);
  });
});

describe('V-01 to V-12 curriculum and asset integrity', () => {
  it('contains 12 complete lessons, 12 practice sets (60 unique Qs), challenge rounds, and bonus writing task', () => {
    expect(CORE_TOPICS).toHaveLength(12);
    expect(ALL_LESSONS).toHaveLength(12);
    expect(PRACTICE_WORLDS).toHaveLength(12);
    expect(PRACTICE_ITEMS).toHaveLength(60);
    expect(CHALLENGE_ROUNDS.length).toBeGreaterThanOrEqual(6);
    expect(WRITING_PERFORMANCE_TASK.checklist.length).toBeGreaterThanOrEqual(5);

    const lessonIds = new Set();
    for (const lesson of ALL_LESSONS) {
      expect(lessonIds.has(lesson.id)).toBe(false);
      lessonIds.add(lesson.id);
      expect(lesson.code).toMatch(/^V-(0[1-9]|1[0-2])$/);
      expect(lesson.discover.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.phases).toHaveLength(6);
      expect(lesson.remember.mistakes.length).toBeGreaterThanOrEqual(3);
      expect(lesson.remember.summary.length).toBeGreaterThanOrEqual(3);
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
      'picnic-scene.jpg',
      'market-scene.jpg',
      'classroom-scene.jpg',
      'homophones-scene.jpg',
      'prefixes-scene.jpg',
      'contractions-scene.jpg',
      'emotions-scene.jpg',
      'descriptive-scene.jpg',
      'spelling-scene.jpg',
      'idioms-scene.jpg',
      'intellia-360-logo.png',
      'v2/hero-v2.jpg',
      'v2/pip-v2.jpg',
      'v2/v01-bird-park-v2.jpg',
    ];
    for (const img of images) {
      const ip = path.join(pub, 'assets', img);
      expect(fs.existsSync(ip), `Missing ${ip}`).toBe(true);
      expect(fs.statSync(ip).size).toBeGreaterThan(10000);
    }
  });
});
