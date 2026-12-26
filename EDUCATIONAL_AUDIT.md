# Educational Content Audit — Intellia Primary 3: Vocabulary & Spelling

**Audit Date:** 2026-12-26  
**Scope:** Deep pedagogical and content audit of all 12 lessons, cartoon scripts, 12 mini-games, 60 practice questions, 6 challenge rounds, 12 assessment items, and 1 bonus picture-writing task.  
**Constraint:** Audit and planning only — no UI redesign, no lesson rewrites, and no application code changes.

**Inspected Source Files:**
- [src/data/lessonsPart1.js](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/data/lessonsPart1.js) (`V-01`–`V-06`)
- [src/data/lessonsPart2.js](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/data/lessonsPart2.js) (`V-07`–`V-12`)
- [src/data/practicePart1.js](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/data/practicePart1.js) (`v-p01`–`v-p06`)
- [src/data/practicePart2.js](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/data/practicePart2.js) (`v-p07`–`v-p12`)
- [src/data/challengeData.js](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/data/challengeData.js) (`ch-01`–`ch-06`)
- [src/data/assessmentData.js](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/data/assessmentData.js) (`v-exam-01`–`v-exam-12`, `v-task-market`)
- [src/labs/VocabLabs.jsx](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/labs/VocabLabs.jsx) (12 mini-games)
- [src/pages/LessonsPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/pages/LessonsPage.jsx) (what is actually rendered vs hidden)

> **Curriculum Alignment Disclaimer:** This audit has **not** been verified against official Singapore MOE Primary 3 English Syllabus documents or official MOE/SEAB AEIS exam specifications. Do **not** market or label this content as "officially MOE/AEIS aligned" until a qualified Singapore Primary educator reviews it against official primary sources. Suitability comments below are based on general Primary 3 (ages 8–9) literacy pedagogy, internal syllabus consistency, and the product's own stated scope.

---

## Executive Verdict

**Current educational readiness: Not yet commercially sufficient as a standalone Primary 3 learning product (average score: `4.5 / 10`).**

The application has a **well-organized topic list** and **friendly, age-appropriate tone**, and the underlying data files actually contain useful definitions, examples, common mistakes, and second concept sections. However, **three systemic educational failures** prevent it from truly teaching Primary 3 students:

1. **More than half of the written curriculum is invisible to the student:** [LessonsPage.jsx](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/pages/LessonsPage.jsx) **never renders** `intro`, `definition`, `objectives`, `sections[1]` (`1B`–`12B`), `section.trick`, `examples`, or `mistakes`. As a result, the app frequently **tests concepts it never displayed** (e.g., Antonyms `1B`, `there/their/they're` `2B`, `won't` & `it's/its` `6B`, Similes `9B`, Silent/double letters `10B`, `borrow/lend` `12B`).
2. **Recognition replaces real learning and production:** Nearly every activity is **3-option multiple choice** (33% chance of guessing right) or trivial 1–3 item tap games. There is **zero typing/dictation spelling**, **zero cloze passage reading**, **zero sentence-writing feedback**, and **heavy word recycling** (e.g., `fragile`, `separate`, `enormous`, `generous`, `a piece of cake` appear repeatedly across stories, labs, practice, and exams).
3. **No teaching-to-mastery loop:** There is no spaced revision, no mistake remediation, no prerequisite scaffolding, no vocabulary retention bank, and **one verified Primary 2 copy leftover** (`V-11` objective: *"common Primary 2 idioms"*).

---

## 1. Inspection of All 12 Existing Lessons

| Lesson | Taught (Rendered Today) | Hidden in Data (Unrendered) | Content Quality, Progression & Issues |
| --- | --- | --- | --- |
| **V-01: Synonyms & Antonyms** | 3-line elephant/mouse story (`enormous`/`huge`/`tiny`), `1A` Synonyms (3 pairs), 4-card sorter lab, 2 quick checks (`cautious`, `polite`), 5 practice Qs. | `intro`, `definition`, `objectives`, **`1B` Antonyms**, `trick`, 4 `examples`, 3 `mistakes`. | **Taught vs tested mismatch:** Antonyms are **never taught in `1B`**, yet tested in QC Q2, Practice Q2/Q4, and Exam Q1 (`generous`/`selfish`). Pairs jump from easy (`happy`/`glad`) to harder (`cautious`/`attentive`) with zero context sentences showing *how* synonyms differ slightly in meaning or register. Challenge `ch-01` reuses `enormous`. |
| **V-02: Homophones & Confused Words** | 3-line seaside story (`sea`/`see`, mentions `stationery`), **`2A` (`stationary/stationery`, `weather/whether`, `principal/principle`)**, 1-sentence `see/sea` lab, 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`2B` (`there/their/they're`, `to/too/two`, `your/you're`)**, `trick`, 3 `examples`, 3 `mistakes`. | **Inverted difficulty:** `2A` displays tough upper-primary pairs (`principal/principle`, `stationary/stationery`) while hiding core P3 high-frequency traps (`2B`) — yet QC Q1 (`They're`) and Practice Q3/Q5 (`their`, `Your/you're`) test `2B`! Story mentions `stationery` without defining it. `2A` is never practiced or assessed. |
| **V-03: Compound Words** | 3-line picnic story (`sunflower`, `butterfly`, `rainbow`), `3A` (3 examples), 4-pair Block Snapper lab, 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`3B` spelling check (`cupboard`, `bookkeeper`, `classroom`)**, `trick`, 3 `examples`, 3 `mistakes`. | Good hands-on concept hook. **Pedagogical error in hidden `mistakes[1]`:** `"The fireman drove a firetruck"` → `"The firefighter drove a fire engine"` teaches inclusive/regional vocabulary rather than compound-word spelling (`fire engine` is *two* words!). Also `bookkeeper` is rare for P3. Lab lacks definitions/sentences for built words. |
| **V-04: Prefixes & Suffixes** | 3-line wizard story (`im-`, `-less`), **`4A` (`im-/in-`, `mis-`, `dis-/re-`)**, 3-item Word Train lab, 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`4B` Suffixes (`-ful`, `-less`, `-ly`, `-er`)**, `trick`, 3 `examples`, 3 `mistakes`. | **Objective mismatch:** Objectives promise `un-`, `re-`, `dis-`, yet `4A` **omits `un-` completely** while Practice Q1 tests `un-`! `4B` (suffixes) is hidden, yet QC Q2 (`helpless`) and Practice Q3–Q5 (`helpful`, `fearless`, `slowly`) test suffixes. Zero teaching of spelling changes when adding suffixes. |
| **V-05: Word Families & Root Words** | 3-line library tree story (`kind`), `5A` (`play`, `kind`, `act` lists), **1-word** scissors lab (`unhappiness`), 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`5B` word roles (`-er/-or`, `-ful/-y`, `-ness/-tion`)**, `trick`, 3 `examples`, 3 `mistakes`. | **Very thin lab:** Only 1 word (`unhappiness`), zero chance to fail. `5B` (choosing noun vs adjective vs person) is hidden yet **essential** for QC Q2 (`players`), Practice Q4 (`kindness`), and Practice Q5 (`artist`). **Zero spelling-change rules** (`happy → happiness`, `bake → baker`). No Challenge round. |
| **V-06: Contractions & Expanded Forms** | 3-line block story (`do not` → `don't`), `6A` (8 pairs), 3-tap Pop-the-Letter lab (**zero wrong choices!**), 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`6B` (`won't`, `it's vs its`, apostrophe spot)**, `trick`, 3 `examples`, 3 `mistakes`. | `6B` contains the **hardest P3 exam traps** (`won't` and `its/it's`) — all hidden! Yet Practice Q4/Q5 and Exam Q6 test them directly. Mini-lab is passive clicking (cannot be answered wrongly). Zero typing practice to test actual apostrophe placement. |
| **V-07: Contextual Vocabulary** | 3-line detective story (`fragile`), `7A` (3 clue types), 1-sentence clue-tapper lab (`fragile`), 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`7B` Plug-In & Test**, `trick`, 3 `examples`, 3 `mistakes`. | **Severe over-repetition:** `"The glass vase is fragile, so hold it gently."` appears in story, examples, AND mini-lab — and `fragile` is tested again in Practice Q2 and Exam Q7! Recognizing a memorized sentence does **not** teach inferring unknown words from context. Zero multi-sentence passage practice. No Challenge round. |
| **V-08: Emotions, Actions & Personalities** | 3-line courtyard story (`generous`, `thrilled`, `tiptoed`), `8A` Feelings & Actions, 3-pair emoji matcher, 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`8B` Personality Traits (`generous`, `honest`, `patient/polite`)**, `trick`, 3 `examples`, 3 `mistakes`. | **Overloaded scope:** Bundles 3 distinct vocabulary categories (emotions, verbs, character traits) into one brief lesson. `8B` is hidden, yet QC Q1 (`honest`), Practice Q3/Q4 (`generous`, `honest`), and Exam Q8 test traits/nuanced emotions. Zero intensity gradients (e.g., *pleased → happy → thrilled*). No Challenge round. |
| **V-09: Descriptive Words & Expressions** | 3-line painter story (`fragrant`), `9A` Five-Sense Word Bank, 3-tap Vivid Upgrade lab (**zero wrong choices!**), 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`9B` Simple Similes (`as light as a feather`, etc.)**, `trick`, 3 `examples`, 3 `mistakes`. | **Tested without teaching:** Similes (`9B`) are completely hidden, yet QC Q2, Practice Q2/Q4, and Exam Q9 all test similes! Lab is click-to-reveal (`nice` → `sunlit, fragrant`), teaching zero judgment/comparison. Reuses `fragrant blossoms` everywhere. No Challenge round. |
| **V-10: Commonly Misspelled Words** | 3-line magnifier story (`seperate`, `necesary`), `10A` (`separate`, `necessary`, `Wednesday`), **1-word** tile lab (`SEPARATE`), 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`10B` Silent & Double Letters (`listen`, `climb`, `tomorrow`, `different`, `i before e`)**, `trick`, 3 `examples`, 3 `mistakes`. | **Severe repetition & missing skill:** Story, `10A`, Lab, AND Challenge Scramble all drill `SEPARATE`! `10B` is hidden yet tested in Practice Q1–Q5 and Exam Q10. **Zero real spelling production** (no audio dictation, no typing input, no proofreading paragraph). |
| **V-11: Idioms & Simple Expressions** | 3-line tea-table story (`all ears`, `piece of cake`), `11A` (`piece of cake`, `hit the nail on the head`, `under the weather`), 3-pair matcher, 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`11B` (`all ears`, `once in a blue moon`, `spill the beans`)**, `trick`, 3 `examples`, 3 `mistakes`. | **Verified level bug:** `objectives[0]` literally reads **"common Primary 2 idioms"** ([lessonsPart2.js:315](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/data/lessonsPart2.js#L315))! Practice Q2 tests `"Break a leg!"` (never taught anywhere!). `11A` teaches `"hit the nail on the head"` (never practiced or assessed anywhere!). `11B` is hidden yet QC Q2 and Practice Q4/Q5 test it. |
| **V-12: Vocabulary for Everyday Situations** | 3-line market story (`queue`, `cashier`, `receipt`), `12A` Word Banks (Library/Market/Clinic), 3-word town sorter, 2 QCs, 5 practice Qs. | `intro`, `definition`, `objectives`, **`12B` Polite Phrases & `borrow vs lend`**, `trick`, 3 `examples`, 3 `mistakes`. | Strong Singapore real-life authenticity (`queue`, `fare card`, `clinic`). However, `12B` (`borrow vs lend`) is hidden yet tested in QC Q2, Practice Q4, and Exam Q12! Zero dialogue practice or polite-response selection. No Challenge round. |

---

## 2. Missing Educational Elements Checklist

| Educational Element | Status | Evidence |
| --- | --- | --- |
| **Clear learning objectives** | **Exists in data, hidden from learner** | Every lesson has 3 `"I can..."` objectives, **never rendered** in `LessonsPage.jsx`. |
| **Simple concept explanations** | **Partial (half hidden)** | `intro` and `definition` are hidden; only `sections[0]` (`1A`–`12A`) renders. `sections[1]` (`1B`–`12B`) and all `trick` mnemonics are hidden. |
| **Worked examples** | **Missing (hidden + non-annotated)** | `examples[]` strings are never rendered and lack step-by-step `"how to solve"` modeling. |
| **Vocabulary in meaningful sentences** | **Weak / Partial** | Many lesson/practice items test isolated word pairs (`happy = glad`, `friend/freind`) instead of rich sentence context. |
| **Common mistakes & misconceptions** | **Exists in data, hidden from learner** | 36 curated mistake pairs exist (`3` per lesson), **never rendered**. One factual mismatch in `V-03` (`fireman/firefighter`). |
| **Guided practice** | **Weak / Inconsistent** | Only 1 checkpoint popup inside `CartoonPlayer` (2 choices, 50% guess). No scaffolded `"let's solve one together"` step before independent practice. |
| **Immediate corrective feedback** | **Partial (weak on wrong answers)** | Correct answers show explanations. Wrong answers in Practice & Quick Checks show generic *"Check the hint and try another option"* instead of diagnosing **why the chosen wrong option fails**. |
| **Gradual difficulty progression** | **Weak** | Practice tags `warm-up`/`core`/`tricky` exist, but only 5 Qs/topic limits progression. `V-02` actually inverts difficulty (`stationary/stationery` before `there/their/they're`). |
| **Revision & reinforcement** | **Missing** | Zero spaced review, zero mistake bank, zero cross-topic spiral review, zero "My Word Book" collection. |
| **Spelling & vocabulary retention activities** | **Weak** | Only tile unscrambling (4 words total in Challenge, 1 in `V-10`). **Zero typing/dictation**, **zero flashcard recall**, **zero syllable chunking**. |
| **Context-based questions** | **Partial (too short)** | All questions are single sentences; **zero multi-sentence reading/cloze passages** (important for real P3 comprehension & cloze readiness). |
| **Meaningful assessment** | **Weak** | 12 items = **1 question per topic**, 3 options (33% guess rate). Cannot reliably diagnose topic mastery. Bonus writing task has zero rubric/feedback. |

---

## 3. Evaluation of Each Learning Stage

| Learning Stage | Intended Educational Purpose | Currently Fulfils Purpose? | How to Improve |
| --- | --- | --- | --- |
| **Cartoon Lessons** (`CartoonPlayer`) | Hook attention, introduce concept in relatable context, model thinking via character dialogue. | **Partially.** Fun visual hook, but only 3 short lines (~40–50 words) — too brief to teach nuances or show multiple examples. Checkpoint is 2-choice (50% guess). | Expand to 4–5 meaningful beats covering both sub-concepts (e.g., Synonym *and* Antonym), give Pip/Leo/Mei clear roles (Guide / Learner who makes a real misconception / Modeler), and use a 3-choice diagnostic checkpoint. |
| **Play & Try** (`LessonsPage` p.2) | Consolidate concepts via visual diagram, rule explanation, and hands-on lab. | **Partially (major gap).** Restored in Phase 1, but shows **only `sec1`**, hiding `sec2`, `definition`, `objectives`, `trick`, `examples`, and `mistakes`. | Split into clear dedicated steps: **Understand** (definition + both rules + worked examples) → **Explore** (common mistakes + contrast) → **Practise** (mini-game). |
| **Mini-Games** (`VocabLabs` — 12 labs) | Active manipulation of target words to deepen understanding and memory. | **Partially.** `V-01`, `V-03`, `V-04`, `V-12` are engaging. `V-05` (1 word), `V-06` (no wrong options), `V-07` (1 repeated sentence), `V-09` (no wrong options), and `V-10` (1 word) are too shallow. | Minimum 5–6 varied items per lab; every lab must require a real decision (no passive click-through); add sentence context & short explanation after every right/wrong tap; add completion summary & retry with fresh items. |
| **Practice Questions** (`PracticePage` — 60 Qs) | Independent spaced application with graduated difficulty and diagnostic feedback. | **Weak.** Only 5 Qs/topic, all 3-option MCQ, generic wrong-answer feedback, zero typing/cloze, no mistake-review loop. | Grow to **12–15 Qs/topic** (4-option MCQ, sentence cloze, find-the-error, odd-one-out, short typing) with option-specific wrong-answer feedback and a `"Review Missed Items"` round. |
| **Spelling Activities** (`V-10` + Scramble) | Build accurate orthographic memory (sound-to-spelling, silent/double letters, proofreading). | **Weak.** Only tile taps on a tiny handful of words (`SEPARATE` repeated twice). Zero audio dictation or keyboard spelling recall. | Add **Listen & Spell** (play ElevenLabs word → child types it), **Missing-Letter Fill**, **Proofreading a Short Paragraph**, and syllable-chunked memory cards. |
| **Picture Composition** (`v-task-market`) | Transfer taught vocabulary into authentic, connected writing. | **Partially.** Nice market illustration, word bank, starters, checklist, and model answer — but hidden under the timed MCQ exam with **no planning scaffold or feedback**. | Separate from the MCQ exam; add a 4-box story planner (`Who / Where / Problem or Event / Ending`), auto-highlight used target words (deterministic string check!), and expand to 2–3 rotating prompts tied to module themes. |
| **Assessment** (`QuizPage` — 12 Qs) | Reliable diagnostic snapshot of student readiness across the module. | **Weak.** 1 item per topic (`0/1` or `1/1`), 3 options, heavily reuses exact taught words (tests memory of lesson sentences, not transfer). | Minimum **2–3 fresh unseen items per topic** (24–36 total, or 2 shorter topic-group tests), 4 options, include a short **Vocabulary Cloze Passage**, and link missed topics straight to targeted revision. |

---

## 4. Lesson-by-Lesson Quality Scorecard (10-Point Scale)

*Scores reflect the **actual rendered + underlying content** inspected today (0–10; 10 = commercial Singapore Primary 3 mastery standard).*

| Lesson | Concept Clarity | Teaching Depth | Example Quality | Age Approp. | Engage-ment | Practice Quality | Feedback Quality | Retention & Revision | Diffic. Progr. | Overall Compl. | **Avg** | Key Reason |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| **V-01 Synonyms & Antonyms** | 6 | 4 | 5 | 8 | 7 | 5 | 4 | 2 | 4 | 4 | **4.9** | Strong intro & sorter lab, **but `1B` Antonyms hidden**; only 5 MCQs, no nuance or revision. |
| **V-02 Homophones & Confused** | 4 | 4 | 5 | 6 | 6 | 5 | 4 | 2 | 2 | 4 | **4.2** | Inverted difficulty: tough `2A` shown, core `2B` (`there/their/they're`) hidden yet tested. |
| **V-03 Compound Words** | 7 | 5 | 5 | 7 | 7 | 5 | 4 | 2 | 4 | 5 | **5.1** | Great Lego-snap concept & lab; hidden `3B` & `fireman/fire engine` misconception flaw. |
| **V-04 Prefixes & Suffixes** | 5 | 4 | 5 | 8 | 7 | 5 | 4 | 2 | 4 | 4 | **4.8** | Good train lab, but `un-` omitted from `4A` and all suffixes (`4B`) hidden yet tested. |
| **V-05 Word Families & Roots** | 5 | 3 | 4 | 8 | 5 | 5 | 4 | 2 | 4 | 4 | **4.4** | Only 1-word lab (`unhappiness`); `5B` parts of speech hidden; no spelling-change rules. |
| **V-06 Contractions** | 5 | 4 | 5 | 8 | 5 | 5 | 4 | 2 | 3 | 4 | **4.5** | `won't` & `it's/its` (`6B`) hidden yet tested; lab has zero wrong options; no typing. |
| **V-07 Contextual Vocabulary** | 5 | 3 | 3 | 8 | 5 | 5 | 4 | 2 | 4 | 4 | **4.3** | Over-recycles exact `fragile` vase sentence 3×; zero multi-sentence passage practice. |
| **V-08 Emotions/Actions/Traits** | 5 | 3 | 4 | 8 | 6 | 5 | 4 | 2 | 3 | 4 | **4.4** | 3 huge topics squeezed together; `8B` personality traits hidden; thin intensity nuances. |
| **V-09 Descriptive Words** | 5 | 3 | 4 | 8 | 4 | 5 | 4 | 2 | 3 | 4 | **4.2** | `9B` similes hidden yet tested; passive click-to-reveal lab with zero wrong choices. |
| **V-10 Commonly Misspelled** | 5 | 3 | 4 | 8 | 5 | 4 | 4 | 2 | 3 | 3 | **4.1** | Drills `SEPARATE` everywhere; `10B` hidden; **zero typing/dictation spelling input**. |
| **V-11 Idioms & Expressions** | 5 | 4 | 5 | 6 | 6 | 4 | 4 | 2 | 3 | 4 | **4.3** | Objective says **"Primary 2 idioms"**; tests untaught `"Break a leg!"`; `11B` hidden. |
| **V-12 Everyday Vocabulary** | 6 | 5 | 6 | 9 | 6 | 5 | 4 | 2 | 4 | 5 | **5.2** | Best real-life Singapore context (`queue`, `clinic`, `receipt`); `12B` (`borrow/lend`) hidden. |

**Portfolio Average:** **`4.53 / 10`** (strongest: `V-12` at `5.2`; weakest: `V-10` at `4.1`).

---

## 5. Critical Educational Gaps (Prioritized)

1. **[Critical] Render-to-Data Disconnection:** Students are tested on concepts locked inside unrendered `sections[1]`, `examples`, `mistakes`, `definition`, and `trick` fields across **all 12 lessons**.
2. **[Critical] Zero Real Spelling Production:** A *Vocabulary & Spelling* module cannot rely solely on MCQ recognition and a single 8-letter scramble; it needs audio dictation + typed recall + proofreading.
3. **[Critical] Insufficient Practice & Assessment Validity:** 5 three-option MCQs per topic and 1 exam item per topic cannot produce reliable mastery evidence or exam readiness.
4. **[High] Generic Wrong-Answer Feedback:** Wrong guesses don't explain the misconception behind the distractor (the highest-value teaching moment!).
5. **[High] No Spaced Revision or Mistake Recovery:** Zero word collection, zero spiral review across lessons, zero targeted remediation loop.
6. **[High] Thin / Passive Mini-Games:** `V-05`, `V-06`, `V-07`, `V-09`, `V-10` lack depth, decision-making, or variety.
7. **[High] Word Recycling (Memorization ≠ Transfer):** Testing the exact same sentence taught 2 minutes earlier (`fragile`, `separate`, `enormous`, `won't`) creates false confidence.
8. **[High] Missing Multi-Sentence Cloze & Context Passages:** Single sentences alone do not prepare students for paragraph-level reading and vocabulary cloze.
9. **[Medium] Level & Copy Inconsistencies:** `V-11` references `"Primary 2"`, `"Break a leg!"` appears untested in the lesson, `V-03` has a confusing `fireman/fire engine` "mistake", `V-02` inverts difficulty, `V-04` omits `un-` from teaching.
10. **[Medium] Missing Challenge Coverage:** 6 of 12 topics (`V-04`, `V-05`, `V-07`, `V-08`, `V-09`, `V-12`) have zero Sentence Builder rounds.
11. **[Medium] Unverified Curriculum Alignment:** Must be reviewed by a Singapore Primary 3 English educator before claiming official MOE/AEIS alignment.

---

## 6. Proposed Reusable Commercial Lesson Structure (12-Stage Pedagogical Model)

Every commercially strong Primary 3 lesson should follow a consistent, predictable progression that **actually teaches before testing**:

| # | Stage | Educational Purpose | Target Duration / Content |
| --- | --- | --- | --- |
| 1 | **Learning Objectives** | Set clear child-friendly expectations (*"By the end, you will be able to..."*). | 2–3 concise `"I can..."` goals + 1-sentence *Why it matters*. |
| 2 | **Concept Introduction** | Activate prior knowledge with a concrete hook before introducing jargon. | Visual prompt / familiar contrast question. |
| 3 | **Story-Based Teaching** | Embed target words naturally inside a relatable 4–5 beat Singapore P3 scenario. | Roles: **Pip** (Guide), **Leo** (Learner who voices a real trap), **Mei** (Modeler). |
| 4 | **Clear Explanations** | Explicitly teach *both* core rules with plain language, mnemonics, and visuals. | Short definition + visual anchor diagram + all sub-rules (`A` & `B` rendered!). |
| 5 | **Worked Examples** | Model expert thinking step-by-step (*"Look for this clue → rule out X → pick Y"*). | 2–3 annotated sentence walkthroughs (highlighting clue words!). |
| 6 | **Guided Practice** | Low-stakes `"Let's do one together"` check with scaffolded hints. | 2–3 interactive questions with immediate step-by-step coaching. |
| 7 | **Interactive Activity** | Active manipulation (sorting, building, matching, or typing) for deeper encoding. | 6–8 varied items per lab; **real decisions** + corrective text feedback. |
| 8 | **Independent Practice** | Graduated application without seeing the rule side-by-side. | 10–15 fresh unseen items: Warm-up → Core (context/cloze) → Challenge (transfer). |
| 9 | **Common Mistakes** | Inoculate students against the exact exam traps children fall for. | 3 explicit `Avoid vs Better + Why` misconception cards + 1 `"Spot the Mistake"` check. |
| 10 | **Revision** | Consolidate memory and feed words into personal review bank. | Summary rule card + **My Word Book** flashcards (word, meaning, audio, sentence) + spaced mini-review. |
| 11 | **Assessment** | Measure **transfer** using fresh unseen words/sentences (never recycled lesson lines). | 3–4 items per topic (4-option MCQ + typed spelling/cloze). |
| 12 | **Feedback & Remediation** | Turn errors into targeted next steps, never just a red X. | Option-specific explanation for wrong choices + automatic route to weaker sub-skill before marking *Confident*/*Mastered*. |

---

## 7. Pilot Lesson Deep Dive: `V-01 Synonyms & Antonyms`

### Why `V-01` Is the Right First Pilot
It is the entry point every student and parent sees first, has clear testable sub-skills (Synonyms vs Antonyms vs Intensity/Nuance vs Context Usage), and cleanly exposes the app's exact teaching-vs-testing gap.

### What Currently Exists
- **Rendered:** 3-line Animal Museum story (`enormous`/`huge`/`tiny`), 2-choice checkpoint (`huge` vs `tiny`), `1A` Synonyms (3 pairs), 4-card magnet sorter, 2 quick checks (`cautious`, `polite`), 5 MCQs (`glad`, `fast`, `*tiny*`, `open—shut`, `brave`), 3-line summary, 1 Challenge round (`enormous`), 1 Exam Q (`generous` antonym).
- **Hidden in Data:** `intro`, `definition`, `objectives`, **`1B` Antonyms**, `trick` mnemonics, 4 `examples`, 3 `mistakes`.

### Why Current Content Is NOT Commercially Sufficient
1. **Never visibly teaches Antonyms (`1B`)**, yet tests them 4 times!
2. **Zero teaching of *context fit* or *shades of meaning*** — e.g., `big` vs `enormous` vs `magnificent` are presented as interchangeable (`big = enormous / magnificent`), which is actually misleading (`magnificent` means impressive/splendid, not simply "big"!).
3. **Zero word-bank expansion** — only ~14 distinct words total across the whole lesson.
4. **Heavy overlap between teaching & testing** (`enormous`, `cautious`, `happy/glad`, `generous/selfish`).
5. **No spelling or sentence-writing component** (children never type a synonym/antonym or upgrade a plain sentence themselves).
6. **Generic wrong-answer feedback** (doesn't explain *why* picking `bold` as an antonym of `brave` is a classic synonym-for-antonym trap!).

### Commercially Strong Pilot Blueprint (`V-01 v2`)

**Target Word Bank (20 curated Primary 3 words across 4 tiers — no duplicates with Exam):**
- *Size & Strength:* `tiny / minute`, `huge / enormous`, `weak / fragile`, `strong / sturdy`
- *Feelings & Traits:* `cheerful / delighted`, `gloomy / miserable`, `polite / courteous`, `rude / impolite`, `brave / courageous`, `timid / cowardly`
- *Actions & Speed:* `rush / dash`, `stroll / wander`, `shout / yell`, `whisper / murmur`
- *Time & State:* `ancient / old`, `modern / new`, `empty / vacant`, `crowded / packed`

**Stage-by-Stage Plan:**
1. **Objectives (3 clear goals):** Identify synonyms in sentences; distinguish antonyms from synonym traps; replace a plain word with an accurate synonym that fits the sentence context (and spell it accurately).
2. **Hook:** *"Which word makes this sentence clearer: 'The __ elephant splashed water' — `big`, `enormous`, or `magnificent`?"* (teaches nuance immediately!).
3. **Story (5 beats, Singapore Zoo / Museum trip):**
   - Pip sets the mission; **Leo falls into the synonym-vs-antonym trap** (*"Opposite of brave? Bold!"*); Mei shows the seesaw vs twin-word test; both solve a 3-option checkpoint (e.g., `huge`, `tiny`, `noisy`).
4. **Clear Explanations (ALL rendered):**
   - **Rule A — Synonyms** ( twin words `=`, *same/similar meaning*, **nuance tip:** check if it fits the sentence!).
   - **Rule B — Antonyms** ( seesaw ends `↔`, *exact opposite meaning*, **prefix shortcut:** sometimes `un-`/`im-`/`dis-` makes an antonym — links forward to `V-04`!).
   - **Rule C — Shades of Meaning** (gradient bar: `pleased → happy → delighted → thrilled` and `chilly → cold → freezing`).
5. **Worked Examples (3 annotated steps):**
   - Example 1: Replacing an underlined word in a sentence (*"Check if the sentence keeps the same meaning"*).
   - Example 2: Spotting the **trap option** when asked for an ANTONYM (*"Watch out! One option is usually a synonym trap!"*).
   - Example 3: Rejecting a near-synonym that doesn't fit context (*"huge meal"* vs *"tall meal"*).
6. **Guided Practice (3 scaffolded items):** Same-meaning check → Opposite-meaning check → Context replacement with inline clue highlighting.
7. **Interactive Activities (2 upgraded mini-games):**
   - *Word Magnet Sorter v2* (8 varied pairs in short context phrases, explanation after every card).
   - *Word Upgrade Studio* (upgrade 3 plain sentences + spell 2 target synonyms with audio/letter-check!).
8. **Independent Practice (12 fresh unseen items — 4-option MCQ + 2 short typed entries):**
   - 3 Warm-up (direct synonym/antonym pairs)
   - 5 Core (context-sentence replacement & synonym-vs-antonym trap)
   - 2 Challenge (mini 2-sentence cloze & shade-of-meaning intensity ordering)
   - 2 Spelling Production (*Listen & Type* e.g., `courageous`, `courteous` or `enormous`, `ancient`)
9. **Common Mistakes (3 cards + 1 Spot-the-Trap check):**
   - Reading *"antonym"* too fast and picking the *synonym* trap.
   - Treating every synonym as 100% interchangeable regardless of context.
   - Confusing *not-same* with *opposite* (`angry` is not the opposite of `sleepy`).
10. **Revision & My Word Book:** Printable/interactive summary card + 12 word cards added to *My Word Book* (word, simple meaning, synonym, antonym, audio, example sentence).
11. **Mastery Mini-Assessment (4 fresh unseen items, 4-option MCQ + 1 typed spelling):** Completely distinct sentences from teaching & practice!
12. **Feedback & Remediation Rules (Deterministic):**
    - Wrong answer = *synonym* when asked for *antonym* → flags **"Same vs Opposite Confusion"** → routes to 2 quick contrast cards.
    - Wrong answer = *wrong shade/context* → highlights the sentence clue word and compares both words side-by-side.
    - Misspelled typed word → reveals syllable-chunked hint (`e-nor-mous`) and retries once.

### Progression from Introduction to Mastery (`V-01`)
```text
New → Introduced (watched story + rules)
    → Practising (completed guided + lab + 12-item set)
    → Needs Revision (if <70% first-attempt accuracy OR repeated synonym/antonym trap)
    → Confident (≥80% first-attempt accuracy + typed spelling accurate)
    → Mastered (≥80% on fresh unseen check on a LATER day / review session)
```

---

## Next Step (Awaiting Your Approval)

No UI or lesson files have been modified yet. Please confirm:
1. Do you approve the **12-stage reusable lesson framework** (Section 6)?
2. Should I proceed to author and wire up the **complete `V-01 Synonyms & Antonyms` pilot lesson content** (including option-specific feedback, nuanced word bank, expanded practice, spelling recall, and fresh assessment items — keeping ElevenLabs audio intact or flagging new strings for audio generation)?
3. Do you have a Singapore Primary 3 educator or official MOE/AEIS word list we should cross-check against?
