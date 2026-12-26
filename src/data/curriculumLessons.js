// Unified 12-Lesson Six-Phase Curriculum Registry (V-01 through V-12)
// Bridges approved V-01 Pilot with complete V-02 through V-12 six-phase lessons.

import { V01_PILOT, evaluateLaterRetention, evaluatePilotPerformance } from './v01PilotData';
import { V02_LESSON, V03_LESSON, V04_LESSON } from './curriculumLessonsPart1';
import { V05_LESSON, V06_LESSON, V07_LESSON, V08_LESSON } from './curriculumLessonsPart2';
import { V09_LESSON, V10_LESSON, V11_LESSON, V12_LESSON } from './curriculumLessonsPart3';

export const V01_LESSON = {
  ...V01_PILOT,
  visualId: 'synonym-antonym-scales',
};

export const ALL_LESSONS = [
  V01_LESSON,
  V02_LESSON,
  V03_LESSON,
  V04_LESSON,
  V05_LESSON,
  V06_LESSON,
  V07_LESSON,
  V08_LESSON,
  V09_LESSON,
  V10_LESSON,
  V11_LESSON,
  V12_LESSON,
];

export const LESSON_BY_ID = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]));

export function evaluateLessonPerformance(score, total, trapCount = 0) {
  return evaluatePilotPerformance(score, total, trapCount);
}

export function evaluateLessonRetention(completedAt, retainedAt = null, nowMs = Date.now()) {
  return evaluateLaterRetention(completedAt, retainedAt, nowMs);
}

/**
 * Returns normalised flat entries across all 12 curated Lesson Word Banks (120 words/entries)
 * for the My Word Book feature.
 */
export function getAllWordBankEntries() {
  const rows = [];
  for (const lesson of ALL_LESSONS) {
    const bank = lesson.remember?.wordBank || [];
    bank.forEach((item, idx) => {
      const relation = item.related || [item.synonym, item.antonym].filter(Boolean).join(' ↔ ') || '—';
      rows.push({
        id: `${lesson.id}-wb-${idx + 1}`,
        topicId: lesson.id,
        lessonCode: lesson.code,
        lessonTitle: lesson.title,
        lessonNumber: lesson.number,
        word: item.word,
        meaning: item.meaning,
        related: relation,
        sentence: item.sentence,
      });
    });
  }
  return rows;
}
