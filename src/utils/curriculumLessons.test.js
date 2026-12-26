import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  ALL_LESSONS,
  LESSON_BY_ID,
  getAllWordBankEntries,
} from '../data/curriculumLessons';
import { CORE_TOPICS } from '../data/moduleMeta';

describe('12-lesson unified six-phase curriculum integrity', () => {
  it('registers all 12 lessons cleanly in order V-01 through V-12', () => {
    expect(ALL_LESSONS).toHaveLength(12);
    expect(CORE_TOPICS).toHaveLength(12);

    ALL_LESSONS.forEach((lesson, idx) => {
      expect(lesson.number).toBe(idx + 1);
      expect(lesson.code).toBe(CORE_TOPICS[idx].code);
      expect(lesson.id).toBe(CORE_TOPICS[idx].id);
      expect(LESSON_BY_ID[lesson.id]).toBe(lesson);
      expect(lesson.phases.map((p) => p.id)).toEqual([
        'discover',
        'understand',
        'learn',
        'practise',
        'remember',
        'assess',
      ]);
    });
  });

  it('provides 120 curated Word Book entries (10 per lesson)', () => {
    const entries = getAllWordBankEntries();
    expect(entries).toHaveLength(120);
    const ids = new Set(entries.map((e) => e.id));
    expect(ids.size).toBe(120);
    for (const e of entries) {
      expect(e.word.trim().length).toBeGreaterThan(0);
      expect(e.meaning.trim().length).toBeGreaterThan(0);
      expect(e.sentence.trim().length).toBeGreaterThan(0);
      expect(e.related.trim().length).toBeGreaterThan(0);
    }
  });

  it('verifies every lesson image asset exists inside public/assets', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    for (const lesson of ALL_LESSONS) {
      const rel = lesson.discover.image.replace(/^\.\//, '');
      expect(fs.existsSync(path.join(publicDir, rel)), `Missing ${rel} for ${lesson.code}`).toBe(true);
    }
  });

  it('validates Discover, Understand, Learn, Play & Practise, Remember, and Show What You Know across V-01–V-12', () => {
    for (const lesson of ALL_LESSONS) {
      // Phase 1: Discover
      expect(lesson.discover.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.discover.beats.length).toBeGreaterThanOrEqual(5);
      expect(lesson.discover.checkpoint.options).toContain(lesson.discover.checkpoint.answer);
      for (const opt of lesson.discover.checkpoint.options) {
        expect(lesson.discover.checkpoint.feedback[opt]).toBeTruthy();
      }

      // Phase 2: Understand
      expect(lesson.understand.definitions.length).toBeGreaterThanOrEqual(2);

      // Phase 3: Learn Together
      expect(lesson.learn.workedExamples.length).toBeGreaterThanOrEqual(3);
      expect(lesson.learn.guided.length).toBeGreaterThanOrEqual(3);
      for (const g of lesson.learn.guided) {
        expect(g.options).toContain(g.answer);
        expect(g.hint.length).toBeGreaterThan(5);
        expect(g.correctFeedback).toBeTruthy();
        for (const opt of g.options) {
          if (opt !== g.answer) {
            expect(g.wrongFeedback?.[opt], `${lesson.code} guided ${g.id} opt "${opt}"`).toBeTruthy();
          }
        }
      }

      // Phase 4: Play & Practise
      expect(lesson.practise.gameItems.length).toBeGreaterThanOrEqual(6);
      for (const item of lesson.practise.gameItems) {
        if (lesson.practise.gameType === 'compound-snap') {
          expect(item.leftOptions).toContain(item.answerLeft);
          expect(item.rightOptions).toContain(item.answerRight);
        } else {
          expect(item.options).toContain(item.answer);
          expect(item.correctFeedback).toBeTruthy();
          for (const opt of item.options) {
            if (opt !== item.answer) {
              expect(item.wrongFeedback?.[opt], `${lesson.code} game ${item.id} opt "${opt}"`).toBeTruthy();
            }
          }
          if (lesson.practise.gameType === 'clue-detective') {
            expect(item.sentenceParts.some((p) => p.isClue)).toBe(true);
            expect(item.sentenceParts.some((p) => p.isTarget)).toBe(true);
          }
        }
      }

      expect(lesson.practise.independent.length).toBeGreaterThanOrEqual(6);
      for (const q of lesson.practise.independent) {
        if (q.inputType === 'text') {
          expect(q.acceptedAnswers.length).toBeGreaterThanOrEqual(1);
          expect(q.correctFeedback).toBeTruthy();
          expect(q.wrongFeedbackText, `${lesson.code} typed indep ${q.id}`).toBeTruthy();
        } else {
          expect(q.options).toContain(q.answer);
          expect(q.correctFeedback).toBeTruthy();
          for (const opt of q.options) {
            if (opt !== q.answer) {
              expect(q.wrongFeedback?.[opt], `${lesson.code} indep ${q.id} opt "${opt}"`).toBeTruthy();
            }
          }
        }
      }

      // Phase 5: Remember
      expect(lesson.remember.summary.length).toBeGreaterThanOrEqual(2);
      expect(lesson.remember.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(lesson.remember.wordBank.length).toBe(10);
      expect(lesson.remember.spelling.length).toBe(4);
      expect(lesson.remember.flips.length).toBeGreaterThanOrEqual(3);

      // Phase 6: Show What You Know (6 unseen questions)
      expect(lesson.assess.length).toBe(6);
      const practiceFingerprints = new Set([
        ...lesson.learn.guided.map((g) => `${g.prompt.trim().toLowerCase()}::${g.answer.toLowerCase()}`),
        ...lesson.practise.independent.map(
          (p) => `${p.prompt.trim().toLowerCase()}::${(p.answer || p.acceptedAnswers?.[0] || '').toLowerCase()}`
        ),
      ]);
      for (const q of lesson.assess) {
        const fp = `${q.prompt.trim().toLowerCase()}::${(q.answer || q.acceptedAnswers?.[0] || '').toLowerCase()}`;
        expect(practiceFingerprints.has(fp), `${lesson.code} leaked question ${q.id}`).toBe(false);
        if (q.inputType === 'text') {
          expect(q.acceptedAnswers.length).toBeGreaterThanOrEqual(1);
          expect(q.correctFeedback).toBeTruthy();
          expect(q.wrongFeedbackText, `${lesson.code} typed assess ${q.id}`).toBeTruthy();
        } else {
          expect(q.options).toContain(q.answer);
          expect(q.correctFeedback).toBeTruthy();
          for (const opt of q.options) {
            if (opt !== q.answer) {
              expect(q.wrongFeedback?.[opt], `${lesson.code} assess ${q.id} opt "${opt}"`).toBeTruthy();
            }
          }
        }
      }
    }
  });
});
