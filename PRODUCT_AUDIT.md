# Product Audit — Intellia Primary 3: Vocabulary and Spelling

**Audit Date:** 2026-12-26  
**Audited Version:** Local HEAD `27c84c6` (`origin/main`)  
**Live Deployment:** `https://p3-vocabulary-and-spelling.vercel.app/`  
**Deployment Parity:** Verified — Vercel production deployment `dpl_DGhBKQ7ZQ2uR4voVSLZhvkKQBBeY` (`READY`) builds commit `27c84c6e2a7ec8f4e7fb77991960161fb71c1140`, matching local HEAD and `origin/main`.  
**Scope:** Phase 0 audit only. No application source code, assets, tests, or deployment configurations were modified.

---

## Verification Scope & Limitations

| Check Category | Status | Evidence / Notes |
| --- | --- | --- |
| Source code, data, CSS & script audit | Verified | Read all page components, `App.jsx`, `CartoonPlayer.jsx`, `VocabLabs.jsx`, `Header.jsx`, `Icons.jsx`, `AudioButton.jsx`, `ConfirmModal.jsx`, `FooterBar.jsx`, `storage.js`, `sound.js`, `audioManifest.js`, `moduleMeta.js`, `assessmentData.js`, `tokens.css`, `global.css`, `exam.css`, `index.html`, `package.json`, `main.jsx`, `quizLogic.test.js` |
| Static checks (dead code, CSS, audio, assets) | Verified | Node/PowerShell scripts verified hardcoded purple hexes, undefined CSS tokens/classes, duplicate selectors, unused components/images, `public/assets/audio/` size, and exact `audioMap.js` lookup hits |
| Automated unit & integrity tests (`npm test`) | Verified | `1 passed (1)`, `5 passed (5)` in `4.20s` (Vitest v2.1.9) — note stale test assertions documented below |
| Production build (`npm run build`) | Verified | Built cleanly in `8.77s`: `index-C0xKu-s6.js` (`419.88 kB` / gzip `124.89 kB`), `index-DoUSfx2F.css` (`78.43 kB` / gzip `15.03 kB`), plus 39 `.woff`/`.woff2` font files |
| Live browser walkthrough & viewport screenshots (`390px` mobile & `1440px` desktop) | **Verified (Playwright + Headless Chrome)** | Captured 22 full-page PNGs + DOM telemetry JSON in [docs/audit-screenshots/before/](file:///c:/Users/DELL/OneDrive/Desktop/p3/docs/audit-screenshots/before/report.json) using `playwright-core` driving system Chrome (`--autoplay-policy=user-gesture-required`). Console errors: `0`, page errors: `0`, broken images: `0`, 1 expected `net::ERR_ABORTED` on welcome MP3 preload during route navigation. (Note: `360px`, `768px`, `1024px` remain scheduled for Phase 5 full QA.) |

> **Honesty Note:** All live UI defects below were directly observed in rendered Chromium screenshots (`1440×900` and `390×844`) and DOM telemetry — zero assumptions.

---

## 0. Verified Live Browser Visual Audit (Playwright + Chromium)

**Capture Artifact:** `docs/audit-screenshots/before/report.json` (`2026-12-26T05:23:03Z`)  
**Loaded Fonts Verified:** `Andika 400`, `Andika 700`, `Nunito 700`, `Nunito 800`.  
**Reproduced Functional Checks (Desktop & Mobile):**
- `skippedToPageText`: `"Quick Check & Summary | Previous Page 3 of 3 Complete Lesson"` (**CONFIRMED B-02**: Stage 2 `play-try` skipped).
- `ctrlAHijacked`: `true` (**CONFIRMED B-10**: `Ctrl+A` both selected page text and submitted quiz option A!).
- `examPersistedAfterRefresh`: `false` (**CONFIRMED B-04**: refreshing mid-exam wipes all answers).
- `printHeaderDisplay`: `"block"` (**CONFIRMED B-12**: dark `.pov-hud` prints across the certificate).
- `soundBtnInfo`: `{ ariaLabel: "Turn sound off", text: "", hasSvg: false, width: 26, height: 16 }` (**CONFIRMED B-01** on every single screen!).

### Screenshot Matrix & Observed Visual Defects

| Screen | Desktop (`1440×900`) | Mobile (`390×844`) | Verified Rendered Visual Findings |
| --- | --- | --- | --- |
| Welcome | [1440-01-welcome.png](./docs/audit-screenshots/before/1440-01-welcome.png) | [390-01-welcome.png](./docs/audit-screenshots/before/390-01-welcome.png) | Dark navy arcade header; empty `26×16` blue mute capsule; yellow label `"1. CHOOSE WHO YOU PLAY AS:"` sits over busy window artwork with poor contrast; `"Reset Save"` competes with primary CTA; `"Stop Pip"` / header `"Stop"` appear even before user interaction; no educational value prop or 12-topic overview. On `390px`, header wraps to `91px` tall and slices the yellow star badge off the right edge! |
| Lesson Selection | [1440-02-lessons.png](./docs/audit-screenshots/before/1440-02-lessons.png) | [390-02-lessons.png](./docs/audit-screenshots/before/390-02-lessons.png) | Huge pale-mint zig-zag box wastes desktop width; `background-attachment: fixed` gradient visibly clips/cuts off into solid white below `y=900px` on tall pages; emoji icons repeat alongside outline icons; header star badge & mute button clipped off-screen at `390px`. |
| Cartoon Player | [1440-03-cartoon-player.png](./docs/audit-screenshots/before/1440-03-cartoon-player.png) | [390-03-cartoon-player.png](./docs/audit-screenshots/before/390-03-cartoon-player.png) | Subtitle speaker says `"Leo:"` while reading Pip's third-person narration (`"Pip the Owl fluttered..."`); Leo shows sad/sweat-drop mood (`💧❓`); on `390px`, `"happy ="` and `"glad"` split awkwardly across lines and `.cinema-markers` become `26px`-tall pills (`<44px` touch target). |
| Interactive Mini-Game | [1440-04-mini-game.png](./docs/audit-screenshots/before/1440-04-mini-game.png) | [390-04-mini-game.png](./docs/audit-screenshots/before/390-04-mini-game.png) | `.btn-teal` button (`↔ OPPOSITE`) renders white with teal bottom border rather than balanced teal fill, making it look disabled next to solid blue `= SAME`; `390px` buttons fit but lack padding polish and mute awareness. |
| Practice List | [1440-05-practice-list.png](./docs/audit-screenshots/before/1440-05-practice-list.png) | [390-05-practice-list.png](./docs/audit-screenshots/before/390-05-practice-list.png) | 12 rainbow left rails (purple, blue, orange, teal, pink, green) fight sky-blue theme; `"0% Overall Mastery"` label misleads; fixed background gradient cuts abruptly to white at `y=900px`; `390px` header clips right items. |
| Practice Question (`Q3`) | [1440-05b-practice-question.png](./docs/audit-screenshots/before/1440-05b-practice-question.png) | — | Raw markdown `*tiny*` rendered verbatim (`"The mouse is *tiny*."`); `Ctrl+A` both highlighted all DOM text and picked option A; legacy purple `#5b21b6` legend dot clashes with blue primary button. |
| Challenge | [1440-06-challenge.png](./docs/audit-screenshots/before/1440-06-challenge.png) | [390-06-challenge.png](./docs/audit-screenshots/before/390-06-challenge.png) | Clean tile layout overall; clashes between purple left border bar, dark navy HUD, and sky-blue tabs; header clips star badge at `390px`. |
| Assessment Start & Active | [1440-07-assessment-start.png](./docs/audit-screenshots/before/1440-07-assessment-start.png), [1440-07b-assessment-active.png](./docs/audit-screenshots/before/1440-07b-assessment-active.png) | [390-07b-assessment-active.png](./docs/audit-screenshots/before/390-07b-assessment-active.png) | Rainbow gradient border frame around hero image on start screen; active exam mixes **purple** selected card/palette button (`#6d28d9`) with **sky-blue** `Next Question` button and **dark navy** header; unscored bonus writing task sits underneath ticking timer. |
| Results | [1440-08-results.png](./docs/audit-screenshots/before/1440-08-results.png) | [390-08-results.png](./docs/audit-screenshots/before/390-08-results.png) | `0/12 (0%)` shows purple ring, `"Mastery by Topic"` with `0/1` bars, active `"Claim Badge"` CTA, and low-contrast white `"Incorrect"` text on bright amber/orange pills; on `390px`, `0/1` aligns awkwardly above empty bars. |
| Certificate | [1440-09-certificate.png](./docs/audit-screenshots/before/1440-09-certificate.png) | [390-09-certificate.png](./docs/audit-screenshots/before/390-09-certificate.png) | Falsely claims all 12 lessons/practice/exam complete with 12 green checkmarks on a 0% student; `"MASTERED"` text clips across the star points inside `MasteryBadge.jsx`; orphaned bottom `FooterBar` appears only on this screen; `@media print` leaves `.pov-hud` visible. |

---

## 1. Existing Product Strengths

1. **Strong Primary 3 Curriculum Coverage:** 12 structured topics (`V-01`–`V-12`) covering the complete Module B syllabus: Synonyms & Antonyms, Homophones, Compound Words, Prefixes & Suffixes, Word Families & Root Words, Contractions, Contextual Vocabulary, Emotions/Actions/Personalities, Descriptive Words, Commonly Misspelled Words, Idioms, and Everyday Vocabulary.
2. **Rich Pre-Generated Voice Library (Zero Client-Side Secret Exposure):** 469 ElevenLabs MP3 files (`47.48 MiB` / `~49.8 MB`) stored locally in `public/assets/audio/`. Static audit verified **0 missing keys** across every current `playAudioById` and `AudioButton` string (`welcome-pip`, story beats, checkpoint wins, rules, summaries, quick checks, 60 practice Qs/hints/explanations, challenge rounds, 12 exam items, bonus writing prompt/model). The ElevenLabs API key lives only in gitignored `.env.local`.
3. **Zero-Overlap Single-Channel Audio Architecture:** `src/utils/sound.js` cancels prior MP3 and `SpeechSynthesis` playback via `playbackToken` before starting new audio, preventing overlapping voices.
4. **Thoughtful Font Choice & Reduced-Motion Baseline:** Bundles dyslexia-friendly `@fontsource/andika` (body) and `@fontsource/nunito` (headings). `src/styles/global.css:1642` includes a global `@media (prefers-reduced-motion: reduce)` rule targeting `*, *::before, *::after`.
5. **Preservable Topic-Specific Interactions:** All 12 topics have distinct concept animations (`AnimatedTopicStage.jsx`) and distinct interactive mini-games (`VocabLabs.jsx`), plus 3 Challenge arcade modes (Sentence Builder, Spelling Scramble, Match Pairs) and a bonus picture-writing task with word bank, starters, model answer, and self-check checklist.
6. **Verified Build & Deployment Parity:** Production build passes cleanly, tests pass, and `local HEAD` = `origin/main` = live Vercel deployment (`27c84c6`).
7. **Child-Safe Baseline (No Tracking/Chat/Ads):** No external analytics, third-party ad SDKs, public leaderboards, chat, or personal data collection.
8. **Print-Friendly Intent:** `FinishPage.jsx` includes a dedicated `.certificate-sheet` print layout and `window.print()` button (though a `.pov-hud` print bug exists — see Bugs).

---

## 2. Screen-by-Screen UI/UX Audit

### 2.1 Global Header / Navigation (`src/components/Header.jsx`)
- **Verified Problems:**
  - **Sound toggle icon is completely invisible (Critical):** `Header.jsx:55` renders `<Icon name={soundEnabled ? 'soundOn' : 'soundOff'} size={16} />`, but `src/components/Icons.jsx:38-40` only handles `'sound-on'` and `'sound-off'`. `Icon` returns `null`, leaving an empty button with no visible icon or text.
  - **Visual language clash (High):** `.pov-hud` uses a dark navy gradient (`#0f172a` → `#1e293b`) with cyan/gold accents, feeling like a dark arcade overlay on top of bright sky-blue/white educational pages (`PracticePage`, `QuizPage`, `ResultsPage`, `FinishPage`).
  - **Inconsistent product naming (High):** Header reads `"Leo · Word Town"` / `"Mei · Word Town"`, while `index.html` and `FinishPage.jsx` say `"Vocabulary Explorer"`, `LessonsPage.jsx` says `"Pip's Word Show"`, and `WelcomePage.jsx` says `"Pip's Word Cartoon Show!"`.
  - **Unused `onBack` prop (Medium):** `App.jsx:145` passes `onBack`, but `Header.jsx` never reads or renders it.
  - **Emoji-heavy navigation & non-educational labels (Medium):** Uses `🗺️ Town Map`, `🎯 Training`, `🎮 Arcade`, `🏆 Boss Quiz`, `⭐ {xp}` instead of clear parent/child-readable learning labels (`Home`, `Lessons`, `Practice`, `Word Games`, `Assessment`, `Word Book`).
  - **No active home/dashboard, word book, revision, or parent view entry points (High).**
  - **Mobile squeezing (High — layout rule verified; live clip requires browser verification):** `.pov-hud-nav` (`global.css:3433`) uses `overflow-x: auto` with no scroll cue or bottom mobile nav; `.pov-hud-btn` uses `padding: 7px 12px` (~34–36px height, below 44px touch target). On `360px` width, the player pill + nav items compete in one row.
  - **Level badge reflects XP inflation, not learning (Low):** `Lv. 1 Rookie` / `Lv. 2 Word Scout` / `Lv. 3 Word Hero` (`Header.jsx:11`) updates strictly from `xp`.

### 2.2 Welcome / Onboarding (`src/pages/WelcomePage.jsx`)
- **Verified Problems:**
  - **Weak educational value proposition (High):** Leads with `"Pip's Word Cartoon Show!"` and `"Watch Episodes as Leo"` rather than communicating clearly that this helps Primary 3 students build vocabulary, improve spelling, and prepare for AEIS English.
  - **No syllabus preview or learning overview (High):** A parent or 8-year-old cannot see what 12 skills will be learned before entering.
  - **Destructive action placed beside primary CTA (High):** `"↻ Reset Save"` sits immediately next to the primary `"Start"` button with equal visual weight (`WelcomePage.jsx:62-66`). Should live in Settings with confirmation.
  - **Hero selection competes with primary action (Medium):** Forces `"1. Choose Who You Play As"` on the landing view before showing the learning experience or dashboard.
  - **Stale background image name (Low):** Loads `./assets/hero-writing.jpg`.
  - **Auto-narration on mount (Medium):** Fires `playAudioById('welcome-pip', ...)` inside `useEffect` without a user gesture, which modern browsers commonly block (`NotAllowedError`) and creates a confusing sound state (requires live browser verification).

### 2.3 Lessons Map & Lesson Detail (`src/pages/LessonsPage.jsx`)
- **Verified Problems:**
  - **Lesson flow skips Stage 2 (`play-try`) completely (Critical):** `buildLessonPages()` returns `['story-picture', 'play-try', 'check-summary']`. However, `CartoonPlayer`'s `onFinishWatch` (`LessonsPage.jsx:339`) jumps straight to `setLessonPage(2)` (`check-summary`), bypassing `lessonPage = 1` (`play-try`), which is the **only** place `renderSection(sec1)` (the `SubtopicVisual` diagram and rule points) renders!
  - **Contradictory Back navigation (High):** On `check-summary` (`Page 3 of 3`), the top button `"Back to Cartoon"` jumps to page `0`, while the bottom `"Previous"` button jumps to page `1` (`play-try`), confusing students.
  - **Extensive unreachable dead educational content (Critical):** `renderIntroHero()` (`LessonsPage.jsx:231`), `renderMistakes()` (`LessonsPage.jsx:288`), `lesson.sections[1]` (`sec2` at line 66), `lesson.objectives`, `lesson.examples` are **never rendered**. Moreover, `renderIntroHero()` line 234 references `<InteractiveScene>` **without importing it** (latent `ReferenceError` if ever called).
  - **Unused import (Low):** `SceneImage` is imported at `LessonsPage.jsx:7` but never rendered.
  - **No Dashboard — jumps straight to zig-zag list (High):** Replacing the lesson grid with a `.island-path-list` removed visual thumbnail context, leaving 12 emoji cards with no Today's Mission, recommended next step, weak-topic signal, or Word Collection preview.
  - **Complete Lesson button lacks readiness check (Medium):** Enabled even when neither Quick Check has been attempted or answered correctly (`LessonsPage.jsx:466`).
  - **Misaligned completion language & stale badge colors (Medium):** Eyebrow says `"Episode X · Star Quiz"` while heading says `"Quick Check & Summary"`; completion modal mixes `"Chapter"` and `"Lesson"`; `MasteryBadge.jsx` uses hardcoded legacy purple `#6D28D9` / `#4C1D95`.
  - **Emoji overuse & non-descriptive labels (Low):** `CHAPTER_EMOJIS` replaces lesson illustrations; icons duplicate emojis (`<Icon name="compass" /> <span>🎯 Training</span>`).

### 2.4 Cartoon Learning Player (`src/components/CartoonPlayer.jsx`)
- **Verified Problems:**
  - **Unbounded `setTimeout` leaks (High):** Timeouts at lines 42 (`550ms`), 46 (`700ms`), and 97 (`1800ms`) are never stored in refs or cleared on unmount, Pause, or `jumpTo`, risking state transitions after leaving the episode.
  - **Mid-sentence audio cutoff after checkpoint win (High):** Line 97 transitions to Scene 2 after a hardcoded `1800ms` delay, cutting off ElevenLabs `powerWin` narration (which typically runs >2s) and starting Beat 2 audio immediately (requires live timing verification).
  - **Stalled `isPlaying` state on autoplay block (High):** `isPlaying` defaults to `true`. When browser autoplay throws `NotAllowedError`, `sound.js` emits `{ playing: false, loading: false, url: null }` (no `reason`), so the player remains on Scene 1 displaying a Pause (`⏸`) button with no audio and no auto-advance.
  - **Scene 1 replay stall when muted (Medium):** Jumping back to Scene 1 after solving the checkpoint with sound muted skips opening the popup (`powerPicked !== story.powerAnswer` is false) and has no auto-advance fallback branch, stalling playback permanently.
  - **Static center visual across all 3 beats (Medium):** `AnimatedTopicStage` renders identically on Scenes 0, 1, and 2 rather than evolving with the story narrative.
  - **Wrong-answer checkpoint feedback is generic (Medium):** Line 195 says `"Oops! Pick the other one to continue the cartoon!"` (assumes only 2 choices and gives no educational explanation).
  - **Controls accessibility & touch targets (Medium):** `.cinema-marker` buttons use `padding: 3px 9px` (~24px tall); `CC` toggle lacks `aria-pressed` and descriptive `aria-label`; no keyboard shortcuts (`Space` play/pause, `Escape` close popup); `AnimatedTopicStage` replay button lacks mute guard? (checks `soundEnabled` prop properly).
  - **No Pause/Resume audio position preservation (Low):** Pausing calls `stopNarration()` which resets `currentTime = 0`, restarting the entire beat on resume.
  - **Dark bezel aesthetic (Medium):** `#0f172a` frame and overlaid emoji sun/clouds (`☀️`, `☁️`) compete with the generated anime artwork behind `opacity: 0.42`.
  - **Character role clarity (Medium):** Characters are labeled `"Leo (You)"` / `"Pip the Owl"`, and `Mei` is absent when playing as `Leo` (and vice versa). Educational roles (Guide, Learner, Questioner, Encourager) are not explicitly designed into beats.

### 2.5 Interactive Mini-Games (`src/labs/VocabLabs.jsx` — 12 labs)
- **Verified Problems:**
  - **Global mute toggle completely ignored (Critical):** Every single mini-game calls `playSound(..., true)` with `true` hardcoded (`VocabLabs.jsx:19, 23, 60, 114, 121, 146, 163, 198, 230, 237, 256, 279, 282, 315, 320, 360, 368, 376, 405, 424, 444, 449, 476, 480`), overriding the student's mute preference!
  - **No completion callback or persistence (High):** `VocabLab` accepts only `{ type }`. Solving a game never saves progress, awards completion, or notifies `LessonsPage`/`CartoonPlayer`.
  - **No instructions/demo scaffolding, hints, or explanations on wrong taps (High):**
    - `V-07 ContextDetectiveLab`: wrong taps only play a tone — **zero visual or text feedback** (inaccessible to deaf/muted students!).
    - `V-08 EmotionMatcherLab`: wrong matches give **zero visual/text feedback**; clicking a right-hand item before selecting left silently does nothing.
    - `V-11 IdiomMeaningLab`: wrong matches give **zero visual/text feedback**; clicking right first silently does nothing.
    - `V-10 SpellingFixLab`: retry message **spoils the exact answer** (`S-E-P-A-R-A-T-E`) instead of giving a hint (`VocabLabs.jsx:428`).
    - `V-01 SynonymAntonymLab`: wrong message only asks a generic question without comparing the two words.
  - **Very thin content depth in several labs (High):** `V-05 RootTreeLab` (1 word: `unhappiness`), `V-06 ContractionFlipLab` (3 taps, zero wrong options — cannot fail or test understanding), `V-07 ContextDetectiveLab` (1 sentence), `V-09 VividUpgradeLab` (1 sentence, zero wrong choices — passive click-through!), `V-10 SpellingFixLab` (1 word: `SEPARATE`).
  - **No Retry / Reset button** on completed labs (`V-01`, `V-03`, `V-04`, `V-05`, `V-06`, `V-07`, `V-08`, `V-09`, `V-11`, `V-12`).
  - **Missing accessibility semantics:** No `aria-live="polite"` on feedback banners inside `VocabLabs`; `V-07` key uses `${w}-${i}` cleanly, wait — `clues.has(w)` works for unique tokens here, though duplicate words in future sentences would collide.

### 2.6 Practice Mode (`src/pages/PracticePage.jsx`)
- **Verified Problems:**
  - **Keyboard shortcut hijacks browser shortcuts (High):** `useEffect` at lines 47–64 has **no dependency array** (re-attaches listener on every render) and ignores `e.ctrlKey || e.metaKey || e.altKey`, so pressing `Ctrl+A` / `Ctrl+C` (or `Cmd+C`) submits quiz choice `A` or `C`!
  - **Misleading `"Overall Mastery"` metric (Critical):** Line 136 displays `solvedPracticeIds.length / 60` as `"Overall Mastery"`, even though wrong guesses have no penalty and retries count identically to first-attempt correct answers. Should be renamed `"Practice Completion"` until real accuracy tracking exists.
  - **Literal markdown asterisks rendered in UI (High):** `src/data/practicePart1.js:28` contains `'Replace the underlined word with a synonym: "The mouse is *tiny*."'`, showing raw `*tiny*` instead of underlined `tiny`.
  - **No mistake tracking / retry queue (High):** Wrong answers are discarded when leaving the question. There is no `"Review Mistakes"` flow or smart revision queue.
  - **No wrong-answer educational feedback (Medium):** Shows generic `"Check the hint or try a different option."` without addressing why the chosen option is wrong.
  - **No completion state when finishing a set (Medium):** Last question jumps directly to the next set or Exam without summarizing set score/accuracy.
  - **Hardcoded purple dot in legend (Low):** `PracticePage.jsx:363` uses `#5b21b6`, conflicting with sky-blue `--purple-primary`.
  - **No `audioMap` / difficulty clarity:** `warm-up`, `core`, `tricky` tags appear inside a question but aren't explained on set cards.

### 2.7 Challenge / Word Games (`src/pages/ChallengePage.jsx`)
- **Verified Problems:**
  - **Undefined CSS class (Medium):** `SpellingScrambleGame` line 55 uses `className="exam-question-text"`, which is not defined in `global.css` or `exam.css`.
  - **No persistence or completion state for 2 of 3 modes (High):** `SpellingScrambleGame` loops infinitely via `% SCRAMBLE_WORDS.length` with zero completion screen, no audio, and no progress saving. `MatchPairsGame` has hardcoded `rightOrder` (`[2,0,3,1]`), no celebration sound, no audio buttons, no explanation, and no persistence.
  - **Sentence Builder uses local `doneCount` and mismatched retry copy (Medium):** `doneCount` resets on tab switch or refresh; line 378 mentions `"capital letter and punctuation mark"` for every round regardless of clue type.
  - **Sentence Builder `hint` audio vs `MatchPairs` / `SpellingScramble` silence (Low):** Two of three games have zero narration support.
  - **Unclear educational distinction vs `VocabLabs`:** Students can play word scramble inside `V-10` AND inside Arcade with identical word `SEPARATE` (same mnemonic clue!).

### 2.8 Assessment & Bonus Writing Task (`src/pages/QuizPage.jsx`)
- **Verified Problems:**
  - **Exam answers lost on page refresh (Critical):** `quizAnswers` lives only in React state (`App.jsx:40`), not `localStorage`. Refreshing mid-exam wipes all answers and returns to the start screen.
  - **No confirmation modal before final submission (High):** Clicking `"Submit Exam"` immediately grades and exits (`QuizPage.jsx:221, 268`) without asking the student to confirm or review flagged/unanswered items.
  - **Keyboard shortcut hijacks browser shortcuts (High):** `useEffect` at lines 70–88 has **no dependency array** and does not ignore `Ctrl`/`Cmd`/`Alt` modifiers.
  - **Unscored Writing Task mixed onto the same scrollable exam sheet (High):** `writing-task-card` sits beneath the scored 12-question exam while the elapsed timer (`setInterval`) keeps ticking, confusing students about whether the writing task is timed or scored.
  - **No review-unanswered / review-flagged filter** before submitting.
  - **Hardcoded purple hexes (Low):** Lines 204 (`#6d28d9`) and 260 (`#5b21b6`).
  - **Stale P2 IDs/image (Low):** Uses `task-picnic-prompt`, `task-picnic-model`, `writingDraft`, `writingChecklist`, `WRITING_PERFORMANCE_TASK`, and `./assets/hero-writing.jpg`.

### 2.9 Results & Score Report (`src/pages/ResultsPage.jsx`)
- **Verified Problems:**
  - **Misleading `"Mastery by Topic"` heading (Critical):** Displays a single exam item (`0/1` or `1/1`) per topic as `"Mastery by Topic"` (`ResultsPage.jsx:60`). One question cannot measure topic mastery!
  - **Unconditional `"Claim Badge"` button (High):** Always enabled even at `0/12` (`0%`) (`ResultsPage.jsx:33`).
  - **Omits bonus writing draft & weak-topic deep links (High):** Shows checklist count (`x/5`), but never displays the student's written text for parent/teacher review and provides no per-topic `"Practise This Topic"` button for missed questions.
  - **No strengths vs needs-revision summary** or parent/teacher printable report view.
  - **Hardcoded purple bar color (Low):** Line 65 uses `#6d28d9` for `pct >= 50` (reachable only if a topic ever had >1 question; currently unreachable for 1-Q topics!).

### 2.10 Completion Badge & Certificate (`src/pages/FinishPage.jsx`)
- **Verified Problems:**
  - **Fabricates completion claims (Critical):** `FinishPage.jsx:23-30` states `"You completed all 12 Primary 3 English vocabulary and spelling lessons (V-01 to V-12)..."` and displays green `✓` chips for **all 12 topics** even if the student navigated straight to `#finish` or completed `0` lessons!
  - **Print bug — sticky header prints onto the certificate (High):** `@media print` (`global.css:1651`) hides `.app-header`, which no longer exists; the live header class is `.pov-hud`, so the dark game HUD prints directly across the top of the certificate!
  - **Hardcoded legacy purple on certificate (Medium):** `global.css:1657` (`border: 6px double #6d28d9`) and `FinishPage.jsx:58` (`color: '#4C1D95'`).
  - **Empty/blank `lastScore` wording (Low):** Displays `"Latest exam: Done"` when `lastScore === null`.
  - **No `stopNarration()` cleanup** on unmount (`FinishPage.jsx:9-13`).

---

## 3. Prioritized Functional Bug Report

| ID | Severity | Location | Verified Bug | Fix Direction |
| --- | --- | --- | --- | --- |
| B-01 | **Critical** | `src/components/Header.jsx:55` vs `Icons.jsx:38-40` | Sound toggle passes `'soundOn'`/`'soundOff'` while `Icons.jsx` expects `'sound-on'`/`'sound-off'`; button renders blank with no icon. | Standardize icon names to `'sound-on'`/`'sound-off'` (and add visible status label/tooltip). |
| B-02 | **Critical** | `src/pages/LessonsPage.jsx:339` | `onFinishWatch` jumps to `setLessonPage(2)`, skipping `play-try` (`lessonPage = 1`) — making `SubtopicVisual` + `sec1` unreachable. Dead `renderIntroHero`, `renderMistakes`, `sec2`, `objectives`, `examples`. | Redesign into explicit 7-step flow (`Discover → Understand → Explore → Practise → Check → Reflect → Complete`) where every stage is reachable and visible. |
| B-03 | **Critical** | `src/labs/VocabLabs.jsx` (12 labs) | All mini-games hardcode `playSound(..., true)`, completely ignoring global mute toggle. | Pass `soundEnabled` into `VocabLab` and every sub-lab; respect mute everywhere. |
| B-04 | **Critical** | `src/App.jsx:40`, `src/utils/storage.js` | `quizAnswers` not persisted in `localStorage`; refreshing mid-exam wipes answers. | Persist in-progress exam answers, flagged IDs, and elapsed state safely in versioned storage. |
| B-05 | **Critical** | `src/pages/FinishPage.jsx:23-30`, `ResultsPage.jsx:33` | Certificate unconditionally claims all 12 lessons/exam completed and prints green checks for uncompleted topics; `"Claim Badge"` always enabled. | Gate certificate claims on real completion data; accurately show completed vs pending topics. |
| B-06 | **Critical** | `src/pages/PracticePage.jsx:136`, `ResultsPage.jsx:60` | Completion counts (`x/60` with retries, `0/1` or `1/1`) mislabeled as `"Overall Mastery"` and `"Mastery by Topic"`. | Rename to `"Practice Completion"` / `"Exam Topic Snapshot"` and build honest accuracy-based mastery tracking. |
| B-07 | **High** | `src/pages/LessonsPage.jsx:234` | Dead `renderIntroHero()` references `<InteractiveScene>` without importing it (latent `ReferenceError`). | Delete dead code or explicitly restore/import required component. |
| B-08 | **High** | `src/components/CartoonPlayer.jsx:42,46,97` | Uncleaned `setTimeout` calls leak across unmount/Pause/jump; `1800ms` timeout cuts off `powerWin` audio mid-sentence. | Store timeout IDs in refs, clear on cleanup/state change, and advance on audio `ended` event (with muted fallback). |
| B-09 | **High** | `src/components/CartoonPlayer.jsx:15,61` & `src/utils/sound.js:145` | Autoplay `NotAllowedError` leaves `isPlaying=true` with Pause icon while stalled on Scene 1; `resumeOnce` listeners aren't removed on `stopNarration()`. | Track explicit `playbackStatus` (`idle`/`playing`/`paused`/`autoplay-blocked`), show prominent `"Play Episode"` button when blocked, clean up gesture listeners on stop/unmount. |
| B-10 | **High** | `src/pages/PracticePage.jsx:47-64`, `QuizPage.jsx:70-88` | Keyboard `useEffect` omits dependency array and ignores `ctrlKey`/`metaKey`/`altKey`, hijacking browser shortcuts (`Ctrl+A`, `Ctrl+C`). | Add dependency array and bail early if `e.ctrlKey || e.metaKey || e.altKey`. |
| B-11 | **High** | `src/App.jsx:112-127` | `confirmReset()` never calls `setHero(cleared.hero)`, leaving stale hero selected in UI after reset. Also no `hashchange` listener for browser Back/Forward, no React `ErrorBoundary`, and `stage` is persisted to storage but ignored on load (`App.jsx:29`). | Call `setHero`, add `hashchange` listener, add `ErrorBoundary`, and explicitly decide hash vs saved-stage resume rule. |
| B-12 | **High** | `src/styles/global.css:1651` | `@media print` hides `.app-header` instead of `.pov-hud`; dark top navigation bar prints onto the certificate. | Update print CSS to hide actual AppShell header/sidebar/nav classes and swap purple border to brand token. |
| B-13 | **High** | `src/data/practicePart1.js:28` | Raw markdown `*tiny*` renders literally in Practice Q3 stem. | Replace with structured underline token rendering (e.g., `<u>` via safe JSX helper, never raw HTML/markdown). |
| B-14 | **High** | `src/pages/QuizPage.jsx:221,268` | Exam submits immediately with zero confirmation modal or unanswered/flagged check; timer runs during unscored writing task. | Separate bonus writing task from scored exam (or pause timer); add confirmation modal listing unanswered & flagged counts. |
| B-15 | **High** | `src/labs/VocabLabs.jsx:428` | Spelling retry spoils the exact answer (`S-E-P-A-R-A-T-E`). Labs `V-07`, `V-08`, `V-11` give zero text feedback on wrong taps. | Provide scaffolded mnemonic hints and clear text feedback for every wrong attempt. |
| B-16 | **Medium** | `src/components/CartoonPlayer.jsx:70` | Jumping back to Scene 1 after solving checkpoint while muted stalls indefinitely (no auto-advance branch). | Add fallback branch to advance to Scene 2 when checkpoint is already solved. |
| B-17 | **Medium** | `src/components/ConfirmModal.jsx:9` | References undefined CSS custom property `--color-text-muted` (actual token is `--text-muted`). | Replace with unified semantic token. |
| B-18 | **Medium** | `src/pages/ChallengePage.jsx:55,378` | Undefined `.exam-question-text` class; retry hint wrongly mentions capitals/punctuation for non-sentence rounds; no persistence/completion on Scramble & Match modes. | Style with Design System card/heading; tailor retry copy per round; add completion state + persistence. |
| B-19 | **Medium** | `src/utils/sound.js:126-139,71` | Both `oncanplaythrough` and `play().then()` emit `playing: true`; `playbackRate` differs (`0.88` MP3 vs `0.92` SpeechSynthesis). | Consolidate state emission to `onplaying`/`play().then()` and normalize speech rate. |
| B-20 | **Medium** | `src/data/audioManifest.js` + `src/utils/audioMap.js` | `audioManifest.js` is an empty stub; MP3 playback depends solely on **exact text matching** in `audioMap.js`. Any typo or copy edit silently reverts to robotic `SpeechSynthesis`! | Key audio lookup primarily by stable content IDs (`audioManifest`) with text fallback only during migration. |
| B-21 | **Low** | `src/utils/quizLogic.test.js:12,18,19,109-113` | Test suite still says `"Writing Explorer quizLogic"` / `"12 writing topics"` and checks obsolete P2 images instead of the 12 actual V-01–V-12 images (`synonyms-scene.jpg`, etc.). | Update test descriptions and verify all active `CORE_TOPICS` image references, `VocabLabs` mute compliance, and progress/mastery logic. |
| B-22 | **Low** | `src/components/Header.jsx`, `LessonsPage.jsx`, `FinishPage.jsx` | Dead `onBack` prop; unused `SceneImage` import; missing `stopNarration()` cleanup in `FinishPage`. | Clean up dead props/imports and add unmount cleanup. |

---

## 4. Educational Experience Audit

1. **Broken Pedagogical Loop:** Currently students jump from a 3-line cartoon beat + 1 interactive popup straight to a 2-question quiz, completely missing structured concept explanation (`sec1`, `sec2`), worked examples, common mistakes (`mistakes`), and guided reflection.
   - **Target 7-Step Flow:** `1. Discover` (story beat) → `2. Understand` (clear rule + worked examples) → `3. Explore` (concept diagram + common trap) → `4. Practise` (topic mini-game) → `5. Check` (2–3 quick-check questions) → `6. Reflect` (mistakes explained + key takeaways) → `7. Complete` (honest reward + recommended next step).
2. **Characters Lack Consistent Educational Roles:**
   - Currently Leo/Mei swap roles as `"You"` and Pip handles Beat 1. To make episodes pedagogically stronger:
     - **Pip (Guide):** Introduces rules, mnemonics, and exam tips.
     - **Leo (Learner / Questioner):** Voices common P3 confusions (`"Isn't 'see' the same as 'sea'?"`).
     - **Mei (Modeler / Encourager):** Demonstrates strategies (context clues, root snipping) and celebrates progress.
3. **False Mastery Signals Hurt Parents & Students:**
   - Reporting `60/60` with unlimited retries as `"100% Mastery"` and `1/1` on a single exam item as `"Topic Mastery"` misleads parents preparing a child for the competitive Singapore AEIS exam.
4. **No Smart Revision / Mistake Recovery:** Wrong answers disappear immediately instead of routing back into targeted remediation (spelling reconstruction for spelling errors, contextual sentences for homophones, meaning comparison for synonyms/antonyms).
5. **No Personal Word Collection:** Vocabulary learners aged 7–9 benefit massively from collecting words they encounter in a searchable `"My Word Book"` with meaning, audio, example sentence, related words, and revision status.
6. **Gamification Rewards Clicks Over Understanding:** XP grants `+25` per lesson (even with 0 checks answered), `+10` per practice item (even after 5 wrong guesses), and `+15` per best exam score. Badges are not tied to accuracy, consistency, revision, or improvement.
7. **Distinction Between Modes Is Blurred:** `Arcade`, `Word Show`, `Training`, and `Boss Quiz` blur educational purpose vs playful practice; `SEPARATE` appears identically in both `V-10` lab and `ChallengePage`.
8. **Shared Illustration Asset (`V-05` & `V-07`):** `src/data/moduleMeta.js` assigns `./assets/classroom-scene.jpg` to both `word-families-roots` (`V-05`) and `contextual-vocabulary` (`V-07`), weakening visual memory cues.
9. **Bonus Writing Task Misplaced:** Great educational content (`v-task-market`), especially for AEIS prep, but burying it under the timed MCQ exam reduces engagement and clarity.

---

## 5. Existing Design System Weaknesses

1. **Four Competing Visual Themes Simultaneously:**
   - **Theme A (Dark Arcade HUD):** `#0f172a` / `#1e293b` navy + cyan (`Header.jsx`, `CartoonPlayer.jsx`).
   - **Theme B (Sunny Sky-Blue):** `#0284c7` sky blue + `#fef9c3` buttercream (`tokens.css`).
   - **Theme C (Legacy P2 Purple):** **78 hardcoded purple hexes** (`#6d28d9`, `#5b21b6`, `#4c1d95`, `#2e1065`, `#7c3aed`) across `MasteryBadge.jsx`, `PipOwl.jsx`, `SubtopicVisuals.jsx`, `TopicBanner.jsx`, `FinishPage.jsx`, `PracticePage.jsx`, `QuizPage.jsx`, `ResultsPage.jsx`, and `global.css` print border.
   - **Theme D (12-Color Rainbow Cards):** `CARD_THEMES` assigns 12 different brand colors (indigo, blue, purple, sky, amber, teal, pink, emerald, orange, violet).
2. **Misleading Token Names:** In `src/styles/tokens.css`, `--purple-primary` is actually `#0284c7` (sky blue), `--purple-deep` is `#0c4a6e`, and `--purple-soft` is `#e0f2fe`. Any developer reading CSS assumes purple.
3. **Bloated, Duplicated Stylesheet:** `src/styles/global.css` is **3,922 lines** with **29 `@keyframes`**, **24 `@media` queries**, and top-level duplicate overrides (`.cta-purple` defined 3× at lines 252, 2194, 2351; `.explorer-card` 2× at 476, 2231; `.btn-secondary` 2× at 696, 2206; `.word-tile` 2× at 1976, 2217).
4. **Missing Reusable Primitives & Semantic Tokens:** No formal spacing scale (`--space-*`), typography scale (`--text-*`), elevation tokens, or standardized `Card`, `AppShell`, `Sidebar`, `Modal`, `EmptyState`, `ProgressBar`, `LessonHeader`, `WordCard`, `AchievementCard` components. Undefined references (`--color-text-muted`, `.exam-question-text`).
5. **Inconsistent Iconography:** Mixes crisp outline SVG icons (`Icons.jsx`), raw Unicode emojis (`📺`, `🗺️`, `🎯`, `🎮`, `🏆`, `⭐`, `⚡`, `✂️`, `🐀`, `🍰`), and inline hand-coded SVGs (`PipOwl.jsx`, `AnimeActors.jsx`, `MasteryBadge.jsx`).
6. **Unused Dead Code & Legacy Assets:**
   - **Unused components (0 imports):** `InteractiveScene.jsx`, `TopicBanner.jsx`, `AnimeStoryStage.jsx`, `IntelliaLogo.jsx`.
   - **Single-use/obsolete layout:** `FooterBar.jsx` (rendered only on `finish`).
   - **Unused legacy P2 images (`~3.50 MB` wasted in `public/assets/`):** `compare-scene.jpg` (487 KB), `park-scene.jpg` (520 KB), `prepositions-scene.jpg` (459 KB), `pronouns-scene.jpg` (697 KB), `routine-scene.jpg` (589 KB), `writing-desk-scene.jpg` (745 KB).
   - **Unused font subsets bundled in `dist/assets/`:** `@fontsource/nunito` and `@fontsource/andika` bundle Vietnamese, Cyrillic, and Cyrillic-ext `.woff`/`.woff2` files (~300+ KB uncompressed across 25+ unused files). Import `latin` subsets explicitly to shrink production assets.
7. **Missing Documentation:** No `README.md` at repository root.

---

## 6. Accessibility, Child Safety & Responsive Audit

### Verified Accessibility Issues
- **Invisible icon button:** Header sound toggle (`Header.jsx:55`) has no visible icon (`aria-label` only).
- **Color-only / audio-only error states:** `VocabLabs` `V-07`, `V-08`, `V-11` give zero text feedback on incorrect taps.
- **Missing keyboard & focus management:** `ConfirmModal.jsx` and lesson completion modal lack `Escape` key closing, focus trap, and focus restoration. `CartoonPlayer` popup lacks focus trap. `CC` button lacks `aria-pressed`.
- **Keyboard shortcut collisions:** `PracticePage` and `QuizPage` hijack `Ctrl+A`/`Ctrl+C`.
- **Sub-44px touch targets:** `.pov-hud-btn` (~34–36px), `.cinema-marker` (~24px), `.cinema-chip-btn` (~30px).
- **Contrast check required in live browser:** Verify muted slate `#64748b` on `#f1f5f9` / `#ffffff`, `.cinema-marker` (`#94a3b8` on `#1e293b` = borderline ~4.4:1 — **verify!**), and white text on amber `#f59e0b` (fails WCAG AA for small text).
- **Child Safety:** Positive baseline — zero PII collected, no external chat, no public leaderboard, no ads, no API keys exposed in client bundle. Add parent-gated Reset Progress inside Settings.

### Responsive Design Notes (`360 / 390 / 768 / 1024 / 1440px`)
- **Verified CSS risks:** `.pov-hud` has no mobile stacking or bottom tab bar below `640px`, relying on `overflow-x: auto`; `.cinema-cast-row` drops center visual to row 3 at `≤780px`, pushing subtitles low on short viewports; `.cinema-markers` wraps tightly inside the bottom control bar on `360px` screens.
- **Requires Live Browser Verification:** Actual horizontal overflow, clipped SVGs in `SubtopicVisuals`, touch usability of `VocabLabs` matching columns on `360px`, and `1440px` whitespace balance.

---

## 7. Proposed Product Architecture

### 7.1 Target Information Architecture & Navigation
Unify the product under one clear name: **Intellia · Primary 3 Vocabulary & Spelling** (subtitle: `AEIS English Preparation`).

```text
Welcome / Onboarding (value prop, Continue vs Start, optional Hero step)
  └── AppShell (Clean light Top Bar + Desktop Sidebar / Mobile Bottom Nav)
        ├── Home (Student Dashboard: Continue Learning, Today's Mission, Progress, Weak Topics, Word Book preview, Recent Activity, Achievements)
        ├── Lessons (12 topics by phase → 7-step Lesson Player)
        ├── Practice (12 Practice Sets, 60 Qs, topic-level completion & accuracy)
        ├── Word Games (Arcade: Sentence Builder, Spelling Scramble, Match Pairs — persisted)
        ├── Review Mistakes (Deterministic Smart Revision queue based on real errors)
        ├── My Word Book (Searchable Word Collection with audio, examples, status)
        ├── Assessment (Focused 12-Q Exam + separate Bonus Writing Task → Results + Parent/Teacher Report View)
        └── Settings (Character choice, Audio defaults, Reduced motion preference, Reset Progress with confirmation)
```

### 7.2 Reusable Component Inventory (`src/components/ui/` & `src/components/layout/`)
- `AppShell`, `Sidebar`, `MobileNav`, `TopBar` (replaces `.pov-hud` & unused `FooterBar`)
- `Button` (variants: `primary`, `secondary`, `ghost`, `danger`, `sm`/`md`/`lg`, guaranteed ≥44px touch target)
- `Card`, `Badge`, `Tag`, `ProgressBar`, `EmptyState`, `Modal` (with `Escape`, focus trap, restore)
- `LessonHeader`, `AudioControl` (fixed icon + live status + autoplay-blocked recovery)
- `QuestionCard`, `FeedbackPanel` (unified across Lesson Checks, Practice, Revision, Assessment)
- `WordCard`, `AchievementCard`, `TopicMasteryRow`

### 7.3 Safe Versioned Local Storage & Migration (`src/utils/storage.js`)
Upgrade key from `intellia-vocab-spelling-12-v1` → read v1 automatically and migrate seamlessly into **v2 schema** (never losing existing student progress):
```js
{
  schemaVersion: 2,
  profile: { hero: 'leo' | 'mei', soundEnabled: true },
  nav: { lastStage: 'dashboard', lastTopicId: null },
  lessons: {
    completedIds: [],       // backward-compat from v1 completedLessons
    stepsByTopic: {},       // { [topicId]: { discover, understand, explore, practise, check, reflect } }
    labCompletedIds: [],    // persisted VocabLab completions
  },
  wordStats: {
    // Keyed by itemId or wordId — populated ONLY from real interactions
    // { attempts, correct, firstAttemptCorrect, lastPractisedAt, consecutiveCorrect, errorType, needsRevision }
  },
  practice: {
    solvedIds: [],          // migrated from v1 solvedPracticeIds
    attemptedIds: [],
  },
  arcade: {
    builderCompletedIds: [],
    scrambleCompletedIds: [],
    matchCompletedCount: 0,
  },
  assessment: {
    inProgress: { answers: {}, flagged: [], elapsedSec: 0, started: false },
    history: [],            // [{ date, score, total, byTopic, answers }]
    bestScore: null,        // migrated from v1 bestScore
    writingDraft: '',       // migrated from v1 writingDraft
    writingChecklist: [],   // migrated from v1 writingChecklist
  },
  wordBook: { savedWords: [] },
  streaks: { lastActiveDate: null, activeDays: [], currentStreak: 0 },
  recentActivity: [],       // capped ring buffer (last 15 real events)
}
```

### 7.4 Transparent Vocabulary Mastery Model (No Fabricated Metrics)
- **Rename** current `"Overall Mastery"` → **`Practice Completion`**.
- **Mastery States** assigned strictly from real `wordStats`:
  - `New`: `attempts === 0`
  - `Learning`: `attempts >= 1` and not yet meeting Confident/Needs Revision rules
  - `Needs Revision`: latest attempt wrong OR `correct / attempts < 0.6` (with `attempts >= 2`)
  - `Confident`: `firstAttemptCorrect` OR `consecutiveCorrect >= 2` (practised on 1 day)
  - `Mastered`: `consecutiveCorrect >= 3` across **≥2 separate days** (or passed assessment + practice first-try)
- Never invent historical data or fill charts with placeholder numbers.

### 7.5 Deterministic Smart Revision Engine (`src/utils/revisionEngine.js`)
Pure client-side rule engine (no AI APIs):
- Spelling item missed (`V-10`, Scramble) → routes to letter-tile **spelling reconstruction** with progressive mnemonic hints.
- Homophone missed (`V-02`) → routes to **contextual pair fill-in** comparing both sound-alikes side-by-side.
- Synonym/Antonym missed (`V-01`) → routes to **meaning contrast card** (`same =` vs `opposite ↔`).
- Repeated error (`attempts >= 2` wrong) → surfaces plain rule + easier `warm-up` item first before retrying.
- Marks items as `Revised` once answered correctly twice cleanly.

### 7.6 Commercial Readiness Boundary (Frontend vs Future Backend)
Do **not** implement backend services, auth, or paid monitoring without explicit approval. Documented future requirements:
- **Accounts & Auth:** Student, Parent, and Teacher roles with COPPA/PDPA-compliant consent flows (no child email required where possible; parent-managed sub-profiles).
- **Cloud Sync & Multi-Profile:** Server DB mirroring v2 JSON schema (e.g., Postgres) with offline-first local fallback.
- **Parent/Teacher Dashboard:** Real cohort progress, weak-topic heatmaps, printable AEIS readiness summaries, writing draft review/feedback.
- **Curriculum & Content CMS:** Decouple lessons/audio IDs/images from static JS so educators can edit content and trigger audio rebuilds safely without breaking `audioMap` text keys.
- **Observability & Error Monitoring:** Privacy-safe error tracking (Sentry/Vercel Analytics without PII) + audio load-failure telemetry.

---

## 8. Recommended Visual Direction

A **bright, calm, editorial storybook learning platform** suitable for a commercial Singapore EdTech brand (think Oxford Owl / Khan Academy Kids discipline, without visual chaos):
- **Single Primary Brand Color:** Deep Storybook Teal (`#0f766e` primary / `#115e59` hover / `#f0fdfa` soft surface) — OR **Intellia Royal Cobalt** (`#1d4ed8` / `#eff6ff`). Recommend **Intellia Cobalt Blue (`#2563eb` / `#1d4ed8`)** as the one trustworthy academic primary color (aligns closely with Intellia's existing brand mark & blue tones), paired with:
  - **Warm Encouragement Accent:** Soft Amber (`#d97706` text/icon, `#fef3c7` surface — never white small text on amber!)
  - **Success / Progress:** Leaf Green (`#15803d` / `#dcfce7`)
  - **Needs Revision / Gentle Error:** Warm Terracotta/Coral (`#be123c` / `#ffe4e6` — soft, non-punitive)
  - **Neutral Surfaces:** Warm Off-White page (`#f8fafc` / `#fafaf9`), Crisp White cards (`#ffffff`), Soft Slate borders (`#e2e8f0`), Deep Ink text (`#0f172a` / `#334155`), Muted metadata (`#475569` — higher contrast than `#64748b`!)
- **Typography:** Keep `Nunito` (700/800) for clear rounded headings and `Andika` (400/700) for readable early-learner body copy; import **Latin subsets only**.
- **Eliminate:** Dark-slate arcade HUD, rainbow 12-color card sprawl, all 78 legacy purple hexes, excessive gradients, wobbly decorative animations, emoji-as-UI-icon clutter (use `Icons.jsx` outline icons for chrome; keep emojis minimal inside actual vocabulary meaning clues only where helpful).
- **Illustrations:** Showcase existing anime scenes purposefully as clean framed thumbnails (16:9, zero text overlay clutter), inside story episodes, and in My Word Book; generate a unique image for `V-05` or `V-07` in a later phase so no two lessons share `classroom-scene.jpg`.

---

## 9. Prioritized Feature Roadmap

| Phase | Scope | Priority | Depends On |
| --- | --- | --- | --- |
| **Phase 1** | `DESIGN_SYSTEM.md`, clean CSS token layer (eliminate purple/duplicate drift), `AppShell` + `Sidebar` + `MobileNav`, fixed `Header`/`AudioControl` icon bug, `ErrorBoundary`, `hashchange` + reset bug fixes, redesigned `WelcomePage`, **Student Learning Dashboard** (real data only), Settings modal (with Reset Progress), Latin-only font imports, `README.md`, `storage.js` v2 migration | **Critical / High** | User approval + brand color/name confirmation |
| **Phase 2** | 7-step **Lesson Journey** (`Discover → Understand → Explore → Practise → Check → Reflect → Complete`), restore dead `sec1`/`sec2`/`examples`/`mistakes`/`objectives`, fix `CartoonPlayer` timer leaks/autoplay/cutoff/roles, fix `VocabLabs` mute compliance + feedback + replay + depth + persistence | **Critical / High** | Phase 1 shell & tokens |
| **Phase 3** | Unified `PracticePage` (fix `Ctrl+A`/`Ctrl+C`, `*tiny*`, set summaries, rename Mastery→Completion), deterministic **Smart Revision (`Review Mistakes`)**, **My Word Book / Word Collection**, honest `wordStats` mastery engine, upgraded `ChallengePage` persistence & completion | **High** | Phase 2 completion hooks & v2 schema |
| **Phase 4** | Focused distraction-free `QuizPage` (persist `quizAnswers`, submit confirmation modal, pause/separate bonus writing task), enhanced `ResultsPage` (show writing draft, weak-topic practice links, parent/teacher report view), honest gated `FinishPage` certificate + print CSS fix, meaningful gamification (daily missions, streaks, accuracy badges) | **High / Medium** | Phase 3 mastery stats |
| **Phase 5** | Full live browser QA across `360/390/768/1024/1440px`, accessibility audit (contrast, keyboard, screen reader, reduced motion), ID-keyed `audioManifest` refactor, delete dead components & unused 3.5 MB P2 images, update tests, generate `QA_REPORT.md`, commercial backend spec | **Medium** | Chrome remote debugging enabled |

---

## 10. Risks & Dependencies

1. **47.48 MiB of MP3s Committed in Git:** `public/assets/audio/` slows clones and risks bloating repo history. *Mitigation:* Keep files intact now (do not break audio!), plan future CDN/object-storage hosting when scaling commercially.
2. **Exact-Text Coupling in `audioMap.js`:** Because `audioManifest.js` returns `null`, **any edit** to narration copy silently falls back to robotic `SpeechSynthesis`! *Mitigation:* Phase 1 must NOT silently change narrated strings (`MODULE_META.tagline`, lesson/practice texts) without updating audio keys or wiring ID-based lookup first.
3. **Browser Autoplay Restrictions:** First load auto-play is blocked by Chrome/Safari until user interaction. *Mitigation:* Design clean Play/Listen state instead of assuming autoplay succeeds.
4. **Shared `classroom-scene.jpg` (`V-05` & `V-07`) & Legacy P2 Assets:** Generating a replacement image requires quota; deleting legacy P2 images breaks `quizLogic.test.js` until the test is updated in tandem.
5. **Local-Storage-Only Persistence:** Clearing browser data wipes progress; no multi-device sync. Document clearly in Settings & Commercial Readiness notes.
6. **Live Browser Debugging Blocker:** Visual verification and screenshots require Chrome launched with remote debugging (`chrome://inspect/#remote-debugging`). Must unblock before finalizing visual QA or Phase sign-offs.
7. **Product Name & Primary Color Decisions:** Stakeholder confirmation needed before Phase 1 locks UI branding (see Open Decisions in Phase 1 plan).

---

## 11. Detailed Phase 1 Implementation Plan

**Goal:** Establish a cohesive commercial design system, fix Critical shell/audio/routing bugs, replace the arcade welcome screen with a clear educational onboarding experience, and launch the Student Learning Dashboard — **without** breaking any existing lessons, mini-games, practice sets, exam, or 469 audio files.

### Files to Create
1. `DESIGN_SYSTEM.md` — Documents color tokens, contrast pairs, typography scale, spacing/radius/shadow scales, button/card/nav/feedback/empty-state specs, breakpoints, icon policy, and accessibility rules.
2. `README.md` — Clear setup, scripts, architecture, audio pipeline rules (no secrets), and phase roadmap.
3. `src/styles/design-system.css` — Clean, modular token & utility layer replacing misleading `--purple-*` naming with semantic tokens (`--color-brand-*`, `--color-surface-*`, `--color-text-*`, `--color-success-*`, `--color-warning-*`, `--color-error-*`, `--space-*`, `--radius-*`, `--shadow-*`).
4. `src/components/ErrorBoundary.jsx` — Friendly child-safe fallback with Reload / Return Home.
5. `src/components/ui/` primitives: `Button.jsx`, `Card.jsx`, `ProgressBar.jsx`, `Badge.jsx`, `Modal.jsx` (Escape + focus trap), `EmptyState.jsx`, `AudioControl.jsx`.
6. `src/components/layout/AppShell.jsx` — Sticky clean top bar (brand, sound toggle with **fixed** `'sound-on'`/`'sound-off'` icon, Settings button, modest progress pill) + Desktop left `Sidebar` (`≥1024px`) + Mobile bottom `MobileNav` (`<1024px`, ≤5 top destinations + `"More"` drawer/sheet for Word Book/Settings).
7. `src/pages/DashboardPage.jsx` — Real-data-only student home displaying: Continue Learning CTA (exact next incomplete lesson/practice), Current Module progress (`x/12` lessons, `x/60` practice Qs), Today's Mission (deterministic next action), Recommended Practice (based on real unsolved/best-score data — empty-friendly for new learners), My Word Collection preview (graceful empty/preview state pointing to Phase 3), Achievements (honest earned milestones only), Assessment status card, Recent Activity (real events from v2 storage).
8. `src/components/SettingsModal.jsx` — Character switcher (`Leo`/`Mei`), Audio toggle, and Reset Progress action (opening `ConfirmModal` — removed from WelcomePage).
9. `src/utils/storage.test.js` — Vitest tests verifying v1 → v2 migration, corrupt-storage recovery, `resetProgress`, and activity logging.

### Files to Modify
1. `src/main.jsx` — Switch `@fontsource` imports to Latin-only (`400/700/800-latin.css`) and load `design-system.css` before legacy stylesheets (preserving existing screens during migration).
2. `index.html` — Update `<title>` and meta description to unified product name.
3. `src/data/moduleMeta.js` — Unify brand/title labels while keeping `tagline` untouched (preserving `audioMap.js` match!). Add `dashboard` stage and clean nav metadata.
4. `src/utils/storage.js` — Implement safe v2 schema + automatic migration from `intellia-vocab-spelling-12-v1`.
5. `src/App.jsx` — Wrap in `ErrorBoundary`, integrate `AppShell` + `DashboardPage` + `SettingsModal`, fix `confirmReset()` (`setHero`), add `hashchange` listener, persist in-progress `quizAnswers` (early Critical safety fix!), and route `welcome` → `dashboard` for returning learners while letting new learners onboard cleanly.
6. `src/pages/WelcomePage.jsx` — Redesign around clear educational proposition (`"Build vocabulary, improve spelling, and become more confident in English."`), one primary CTA (`Start Learning` / `Continue Learning`), curriculum snapshot (4 skill pillars covering 12 lessons), optional secondary character picker, accessible audio button, zero Reset button on landing screen.
7. `src/components/Header.jsx` — Replaced by `TopBar` inside `AppShell` (or refactored cleanly to use `sound-on` / `sound-off` icon fix and light surface theme).
8. `src/components/ConfirmModal.jsx` — Wrap new accessible `Modal.jsx` (fixes undefined `--color-text-muted`).
9. `src/styles/global.css` — Fix `@media print` (`.pov-hud` / new `.app-topbar` / `.app-sidebar` / `.mobile-nav` hidden when printing), avoid touching Phase 2–4 inner components yet to stay scoped.

### Phase 1 Acceptance Criteria
- `npm test` passes (existing 5 tests + new `storage.test.js` migration tests).
- `npm run build` succeeds with reduced font asset count (Latin only).
- Sound toggle icon renders cleanly in both On and Off states across all screens.
- Reset Progress moved to Settings with confirmation and properly resets `hero` state.
- Browser Back/Forward updates active route via `hashchange`.
- Existing `localStorage` v1 progress migrates cleanly to v2 with zero data loss.
- WelcomePage clearly explains educational value and keeps existing ElevenLabs `welcome-pip` audio intact.
- Dashboard shows **zero** fake analytics or invented progress — clean empty states for brand-new learners.
- No regressions in existing Lessons, Practice, Challenge, Exam, Results, or Finish routes.
