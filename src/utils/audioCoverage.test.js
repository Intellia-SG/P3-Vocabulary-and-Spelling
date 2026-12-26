import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { audioMap } from './audioMap';
import { ALL_LESSONS, getAllWordBankEntries } from '../data/curriculumLessons';
import { MODULE_META } from '../data/moduleMeta';
import { PRACTICE_WORLDS } from '../data/practiceData';
import { CHALLENGE_ROUNDS } from '../data/challengeData';
import { ASSESSMENT_ITEMS, WRITING_PERFORMANCE_TASK } from '../data/assessmentData';

describe('100% ElevenLabs static MP3 audio coverage', () => {
  it('maps and ships valid non-empty MP3 files for every lesson, Word Book, practice, challenge, and assessment phrase', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const required = new Set();
    const add = (t) => {
      const clean = typeof t === 'string' ? t.trim().replace(/\s+/g, ' ') : '';
      if (clean) required.add(clean);
    };

    add(MODULE_META.tagline);
    add('Vocabulary Explorer complete! Well done!');
    add('Check the hint and try another answer.');
    add('Congratulations! You completed this lesson.');
    add('Not quite right.');
    add('Challenge complete! You built every sentence cleanly.');

    for (const w of PRACTICE_WORLDS) {
      add(`${w.title}. ${w.subtitle}`);
      for (const q of w.questions) {
        add(q.question);
        add(q.hint);
        add(q.explanation);
      }
    }

    for (const c of CHALLENGE_ROUNDS) {
      add(c.clue);
      add(c.hint);
      add(c.explanation);
      add(c.expected.join(' '));
    }
    for (const word of ['wednesday', 'tomorrow', 'necessary', 'cupboard', 'generous', 'receipt']) {
      add(word);
    }

    for (const ex of ASSESSMENT_ITEMS) {
      add(ex.question);
      add(ex.explanation);
    }
    add(WRITING_PERFORMANCE_TASK.prompt);
    add(WRITING_PERFORMANCE_TASK.modelAnswer);

    for (const lesson of ALL_LESSONS) {
      for (const b of lesson.discover.beats) add(b.line);
      for (const g of lesson.learn.guided) add(g.prompt);
      for (const ip of lesson.practise.independent) add(ip.prompt);
      for (const sp of lesson.remember.spelling) add(sp.word);
      for (const a of lesson.assess) add(a.prompt);
    }

    for (const wb of getAllWordBankEntries()) {
      add(`${wb.word}. ${wb.sentence}`);
    }

    expect(required.size).toBe(649);
    for (const phrase of required) {
      const relUrl = audioMap[phrase];
      expect(relUrl, `Missing audioMap entry for: "${phrase}"`).toBeTruthy();
      const absPath = path.join(publicDir, relUrl.replace(/^\.\//, ''));
      expect(fs.existsSync(absPath), `Missing MP3 file on disk: ${relUrl}`).toBe(true);
      expect(fs.statSync(absPath).size, `Empty/corrupt MP3: ${relUrl}`).toBeGreaterThan(500);
    }
  });

  it('does not retain browser speechSynthesis fallback in sound.js', () => {
    const soundSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/sound.js'), 'utf8');
    expect(soundSrc).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
  });
});
