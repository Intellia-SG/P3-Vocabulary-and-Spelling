# Intellia — Primary 3 Vocabulary & Spelling

Interactive Primary 3 English learning module designed for students (~7–9 years old) preparing for Singapore AEIS English examinations.

## Features
- **12 Curriculum Topics (`V-01`–`V-12`):** Synonyms & Antonyms, Homophones, Compound Words, Prefixes & Suffixes, Word Families & Roots, Contractions, Contextual Vocabulary, Emotions/Actions/Personalities, Descriptive Words, Commonly Misspelled Words, Idioms, and Everyday Vocabulary.
- **Pre-Generated Voice Narration:** Static MP3 narration assets stored in `public/assets/audio/` with zero API keys exposed client-side.
- **Interactive Practice & Assessment:** Story lessons, topic mini-games, 60 practice questions, word arcade challenges, 12-item assessment, and bonus writing task.

## Scripts
```bash
npm install      # install dependencies
npm run dev      # start local dev server
npm test         # run Vitest unit and integrity tests
npm run build    # build production bundle into dist/
npm run preview  # preview production build locally
```

## Curriculum Documentation
Architecture audit, cross-lesson vocabulary matrix, learning progression, and complete six-phase content specifications for external educator review:

- [Curriculum Audit & Content Architecture (V-02 to V-12)](./docs/V02_TO_V12_CURRICULUM_ARCHITECTURE.md)
- [V-01 Content Spec — Synonyms & Antonyms (Pilot)](./docs/V01_CONTENT_SPEC.md)
- [V-02 Content Spec — Homophones & Confused Words](./docs/specs/V02_CONTENT_SPEC.md)
- [V-03 Content Spec — Compound Words](./docs/specs/V03_CONTENT_SPEC.md)
- [V-04 Content Spec — Prefixes & Suffixes](./docs/specs/V04_CONTENT_SPEC.md)
- [V-05 Content Spec — Word Families & Root Words](./docs/specs/V05_CONTENT_SPEC.md)
- [V-06 Content Spec — Contractions & Expanded Forms](./docs/specs/V06_CONTENT_SPEC.md)
- [V-07 Content Spec — Contextual Vocabulary](./docs/specs/V07_CONTENT_SPEC.md)
- [V-08 Content Spec — Emotions, Actions & Personalities](./docs/specs/V08_CONTENT_SPEC.md)
- [V-09 Content Spec — Descriptive Words & Expressions](./docs/specs/V09_CONTENT_SPEC.md)
- [V-10 Content Spec — Commonly Misspelled Words](./docs/specs/V10_CONTENT_SPEC.md)
- [V-11 Content Spec — Idioms & Simple Expressions](./docs/specs/V11_CONTENT_SPEC.md)
- [V-12 Content Spec — Vocabulary for Everyday Situations](./docs/specs/V12_CONTENT_SPEC.md)

> **Audio & Secrets Note:** Never commit `.env.local` or third-party API keys. Curriculum specifications above have not yet been verified against official MOE Primary 3 or AEIS documentation.
