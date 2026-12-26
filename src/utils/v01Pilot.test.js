import { describe, it, expect } from 'vitest';
import { V01_PILOT, evaluateLaterRetention, evaluatePilotPerformance } from '../data/v01PilotData';

describe('V-01 pilot content integrity', () => {
  it('has 6 phases with realistic session timing summing to 28 minutes', () => {
    expect(V01_PILOT.phases).toHaveLength(6);
    const totalMin = V01_PILOT.phases.reduce((sum, p) => sum + parseInt(p.time, 10), 0);
    expect(totalMin).toBe(28);
  });

  it('keeps fresh assessment words separated from teaching and practice targets', () => {
    const assessTargets = ['wealthy', 'rich', 'narrow', 'wide', 'frightened', 'scared', 'ancient', 'modern', 'assist', 'loose', 'tight'];
    const coreWords = new Set(V01_PILOT.remember.wordBank.map((w) => w.word.toLowerCase()));
    for (const w of assessTargets) {
      expect(coreWords.has(w), `Assessment word "${w}" leaked into wordBank`).toBe(false);
    }
  });

  it('keeps Phase 6 assessment balanced (3 synonyms, 3 antonyms) with exact revised wording', () => {
    const syns = V01_PILOT.assess.filter((q) => q.kind === 'synonym');
    const ants = V01_PILOT.assess.filter((q) => q.kind === 'antonym');
    expect(syns).toHaveLength(3);
    expect(ants).toHaveLength(3);

    const q2 = V01_PILOT.assess.find((q) => q.id === 'v01-a2');
    expect(q2.correctFeedback).toContain('not wide');

    const q4 = V01_PILOT.assess.find((q) => q.id === 'v01-a4');
    expect(q4.answer).toBe('modern');

    const q6 = V01_PILOT.assess.find((q) => q.id === 'v01-a6');
    expect(q6.prompt).toContain('My shoelace was loose, but Dad pulled it');
    expect(q6.acceptedAnswers).toEqual(['tight']);
  });

  it('fixes Guided Practice Q3 grammar and temperature boiling safety note', () => {
    const g3 = V01_PILOT.learn.guided.find((q) => q.id === 'g-3');
    expect(g3.prompt).toBe('"The cheetah is fast, but the snail is ___."');
    expect(g3.answer).toBe('slow');
    expect(V01_PILOT.understand.temperatureScale.warm.map((t) => t.word)).not.toContain('boiling');
    expect(V01_PILOT.understand.temperatureScale.boilingNote).toContain('liquids');
    expect(V01_PILOT.understand.noisyNuance).toContain('contextually similar');
  });

  it('validates all MCQ answers exist in options and evaluates performance bands honestly', () => {
    for (const q of [...V01_PILOT.learn.guided, ...V01_PILOT.practise.gameItems, ...V01_PILOT.practise.independent, ...V01_PILOT.assess]) {
      if (q.options) expect(q.options).toContain(q.answer);
    }
    expect(evaluatePilotPerformance(2, 6, 2).band).toBe('Needs Revision');
    expect(evaluatePilotPerformance(4, 6, 0).band).toBe('Developing');
    expect(evaluatePilotPerformance(6, 6, 0).band).toBe('Strong Today');
  });

  it('keeps later retention separate and locked on the day of completion', () => {
    const t0 = Date.parse('2026-12-26T10:00:00Z');
    expect(evaluateLaterRetention(null, null, t0).status).toBe('Not Checked Yet');
    expect(evaluateLaterRetention('2026-12-26T09:00:00Z', null, t0).canCheckNow).toBe(false);
    expect(evaluateLaterRetention('2026-12-26T09:00:00Z', null, t0).status).toContain('Due in 2+ days');
    // Same-day or +1 day cannot unlock retention even if retainedAt were set
    expect(evaluateLaterRetention('2026-12-26T09:00:00Z', '2026-12-26T09:30:00Z', t0).status).toContain('Due in 2+ days');
    // +2 days later unlocks and accepts check
    const tPlus2Days = Date.parse('2026-12-28T10:00:00Z');
    expect(evaluateLaterRetention('2026-12-26T09:00:00Z', null, tPlus2Days).canCheckNow).toBe(true);
    expect(evaluateLaterRetention('2026-12-26T09:00:00Z', '2026-12-28T10:00:00Z', tPlus2Days).status).toBe('Retained');
  });
});
