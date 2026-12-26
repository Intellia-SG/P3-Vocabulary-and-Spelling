# Curriculum Audit & Content Architecture — V-02 to V-12

**Product:** Intellia · Primary 3 Vocabulary & Spelling (Singapore)  
**Scope:** Educational content audit of `V-02`–`V-12`, duplication & gap analysis, cross-lesson vocabulary/concept matrix, and 12-lesson learning progression (`V-01`–`V-12`).  
**Constraint:** Content architecture and specifications only — **no implementation or code modifications to V-02–V-12**.

> **Curriculum Alignment Disclaimer:** None of the 12 lessons have been verified against official Singapore MOE Primary 3 English Syllabus documents or official MOE/SEAB AEIS specifications. Educator validation checkpoints are explicitly noted in each spec.

---

## 1. Deep Audit of Existing Lessons (V-02 to V-12)

*(Verified directly against `src/data/lessonsPart1.js`, `lessonsPart2.js`, `practicePart1.js`, `practicePart2.js`, `challengeData.js`, `assessmentData.js`, `VocabLabs.jsx`, and `LessonsPage.jsx`.)*

| Lesson | Currently Teaches (Visible) | Missing / Hidden Concepts | Duplicated Concepts & Weak Examples | Spelling & Format Gaps | Assessment Problems |
| --- | --- | --- | --- | --- | --- |
| **V-02 Homophones & Confused Words** | 3-line seaside story (`sea/see`, unglossed `stationery`), `2A` (`stationary/stationery`, `weather/whether`, `principal/principle`), 1-sentence `see/sea` lab. | `2B` core traps (`there/their/they're`, `to/too/two`, `your/you're`), worked comparisons, common mistakes, `intro`, `definition`. | **Inverted difficulty:** `principal/principle` and `stationary/stationery` sit at the front while P3 essentials hide in `2B`. Story mentions `stationery` without defining it. `see/sea` repeats across story, lab, and Practice Q4. | Zero typed fill-in-the-blank spelling in homophone sentences. | QC Q1 (`They're`), Practice Q3/Q5 (`their`, `Your/you're`) test hidden `2B`; `2A` is never tested; Exam Q2 introduces `write/right/ride` with only 1 total exam item. |
| **V-03 Compound Words** | 3-line picnic story (`sunflower`, `butterfly`, `rainbow`), `3A` (3 closed compounds), 4-pair Block Snapper lab. | `3B` spelling rules (`cupboard`, `bookkeeper`, `classroom`), definitions for built compounds, common mistakes. | **Factual/pedagogical flaw in hidden `mistakes[1]`:** `"fireman/firetruck"` → `"firefighter/fire engine"` teaches regional usage, not closed compounds (`fire engine` is open!). `bookkeeper` is uncommon for P3. | Zero typed compound assembly; lab accepts taps only. | Exam Q3 reuses taught word `cupboard`; zero non-example distinction on *open vs closed* compounds except 1 practice item. |
| **V-04 Prefixes & Suffixes** | 3-line wizard story (`im-`, `-less`), `4A` (`im-/in-`, `mis-`, `dis-/re-`), 3-item Word Train lab. | **`4B` Suffixes (`-ful`, `-less`, `-ly`, `-er`) completely hidden**, yet tested! `un-` omitted from `4A` despite being in objectives. | `4B` lumps adverb `-ly` and person `-er` together. `im-` taught alongside `in-` without explaining sound rule (`im-` before `p`/`m`/`b` or simple examples). | Zero typed `-ful` single-`l` spelling check (`careful`, `helpful`). Zero Challenge round. | QC Q2 (`helpless`) and Practice Q3–Q5 test hidden `4B` suffixes; Practice Q1 tests omitted `un-`. Exam Q4 uses `unfair` (predictable `un-`). |
| **V-05 Word Families & Root Words** | 3-line library tree story (`kind`), `5A` word lists (`play`, `kind`, `act`), **1-word** scissors lab (`unhappiness`). | `5B` word-role choice (`-er/-or`, `-ful/-y`, `-ness/-tion`), **all spelling-change rules** (`y → i`, drop `e`, double consonant). | `kindness` & `unhappy` repeat across `V-04`, `V-05`, and Practice Q3/Q4 without deliberate spiral framing. `5A` lists words without sentence meaning. | Lab uses only **1 word** (`unhappiness`) and cannot fail; zero typed root extraction or derived spelling. | QC Q2 (`players`), Practice Q4 (`kindness`), Q5 (`artist`) test hidden `5B`; Exam Q5 (`carefully → care`) tests suffix-stripping without teaching double-affix spelling. |
| **V-06 Contractions & Expanded Forms** | 3-line block story (`do not → don't`), `6A` list, **3-tap guaranteed-pass lab** (`don't`, `I'm`, `isn't`). | **`6B` irregular `will not → won't`**, **`it's vs its`**, apostrophe placement rules, mistakes. | Lab has **zero wrong choices** (cannot diagnose misplaced apostrophe like `do'nt`). Same `do not`/`is not` repeats in story, `6A`, and lab. | Zero typed apostrophe placement (`couldn't`, `won't`); typing apostrophes is crucial for P3 writing! | Practice Q4/Q5 & Exam Q6 test hidden `6B` (`won't`, `its/it's`). Single 3-option MCQ cannot confirm apostrophe mastery. |
| **V-07 Contextual Vocabulary** | 3-line detective story (`fragile`), `7A` (3 clue strategies), 1-sentence `fragile` clue-tapper. | `7B` Plug-In & Test strategy, multi-sentence **passage clues**, non-`fragile` examples, mistakes. | **Severe 5× duplication:** `"The glass vase is fragile, so hold it gently."` appears in story, examples, lab, Practice Q2, AND Exam Q7! `7A` uses `timid` (also V-01/V-08) and `exhausted` without follow-up. | Wrong taps in lab produce **no text feedback**; zero typed inference or 2–4 sentence mini-passage cloze. | Exam Q7 tests `fragile` verbatim from the lesson — tests recall of one memorized sentence, not transferable context reading. Zero Challenge round. |
| **V-08 Emotions, Actions & Personalities** | 3-line courtyard story (`generous`, `thrilled`, `tiptoed`), `8A` Feelings & Actions, 3-pair emoji matcher. | **`8B` Personality Traits (`generous`, `honest`, `patient/polite`) hidden**, intensity gradients, `"show vs tell"` coaching. | Cramming **3 large topics** into 3 lines weakens depth. `polite` overlaps `V-01`; `generous` leaks into `V-01` old exam & `V-08` Practice & Assessment. | Lab fails silently on wrong match; zero typed word choice or nuance sorting. | QC Q1 (`honest`), Practice Q3/Q4 (`generous`, `honest`), Exam Q8 (`nervous`) test hidden/shallow items. Zero Challenge round. |
| **V-09 Descriptive Words & Expressions** | 3-line painter story (`fragrant`), `9A` Five-Sense Word Bank, **3-tap passive lab** (`nice`→`sunlit, fragrant`). | **`9B` Simple Similes** (`as light as a feather`, `as busy as a bee`), sensory contrast, mistakes. | `fragrant blossoms` & `nice/good` repeat across story, `9A`, lab, and Practice Q3. `VividUpgradeLab` has **zero wrong options** (no decision-making). | Zero typed descriptive upgrade or simile completion. | QC Q2 (`white as snow`), Practice Q2/Q4, and Exam Q9 (`bright as diamonds`) test hidden `9B` similes! Zero Challenge round. |
| **V-10 Commonly Misspelled Words** | 3-line magnifier story (`seperate`, `necesary`), `10A` (`separate`, `necessary`, `Wednesday`), **1-word tile lab** (`SEPARATE`). | **`10B` Silent letters (`listen`, `climb`, `know`) & double letters (`tomorrow`, `different`) & `i before e`**, proofreading practice. | **`SEPARATE` recycled 4×** (story, `10A`, lab with `"A RAT"`, AND Challenge Scramble!). Challenge Scramble spoils/drills only 4 words (`SEPARATE`, `NECESSARY`, `GENEROUS`, `CAUTIOUS`). | **Biggest gap:** Lesson titled *Commonly Misspelled Words* has **zero audio dictation / typed spelling recall** and **zero proofreading paragraphs**! | Practice Q1–Q5 and Exam Q10 test `10B` words (`friend`, `tomorrow`, `listen`, `different`, `climb`, `because`) that were completely hidden from `V-10` UI. |
| **V-11 Idioms & Simple Expressions** | 3-line tea story (`all ears`, `piece of cake`), `11A` (`piece of cake`, `hit the nail on the head`, `under the weather`), 3-pair matcher. | `11B` (`all ears`, `once in a blue moon`, `spill the beans`), figurative-vs-literal contrast, mistakes. | **Verified bug (`lessonsPart2.js:315`):** Objective says **`"common Primary 2 idioms"`**. `hit the nail on the head` is taught in `11A` but never practiced/assessed; `"Break a leg!"` appears in Practice Q2 **without ever being taught**! | Lab gives zero text feedback on wrong tap; zero context-paragraph usage. | Exam Q11 tests taught idiom `all ears` directly. No fresh unseen idioms to test context inference. |
| **V-12 Everyday Vocabulary** | 3-line market story (`queue`, `cashier`, `receipt`), `12A` word banks (`Library`, `Market`, `Clinic`), 3-word town sorter. | **`12B` Polite expressions & `borrow vs lend`**, transport/school dialogue contexts, mistakes. | Best real-world Singapore relevance, but `borrow` repeats across `12A`, lab, Practice Q4, and Exam Q12! Lab has only 3 items. | Zero typed dialogue completion or polite-reply selection. Zero Challenge round. | QC Q2, Practice Q4, and Exam Q12 all test `borrow` verbatim from `12A/12B`, leaking the exam answer. |

---

## 2. Systemic Duplications & Cross-Lesson Gaps

### Unintentional Word Collisions Removed in V-02–V-12 Specs
| Word / Pair | Previous Collision | Clean Ownership Assigned |
| --- | --- | --- |
| `enormous / brave / polite / cautious / neat / tidy / cheerful / rough` | Spread haphazardly across `V-01`, `V-08`, `Challenge` | Owned in **`V-01`** (with only `V-04` connecting `un-` prefix opposites explicitly and `polite` behavior distinguished from `V-12` polite phrases). |
| `generous / selfish` | Tested in old `V-01` Exam + `V-08` Story + Lab + Practice | Owned exclusively by **`V-08` Personality Traits** (removed from `V-01`). |
| `fragile` | Repeated 5× inside `V-07` (`Story`, `Examples`, `Lab`, `Practice Q2`, `Exam Q7`) + earlier `V-01` draft | Owned by **`V-07`** (taught once in Story/Understand, **retired** before `V-07` Assessment). |
| `separate` | Repeated 4× inside `V-10` + `Challenge` | Owned by **`V-10` Core**, freeing Challenge & Spelling Recall to cover `tomorrow`, `believe`, `Wednesday`, `friend`, `necessary`. |
| `timid` | Used in `V-01`, `V-07`, and `V-08` | Owned in **`V-07` Contrast Clues** (`V-01` uses `afraid`; `V-08` uses `shy`/`nervous`). |
| `purchase / buy / borrow` | `buy` in `V-01` vs `borrow` in `V-12` | `V-01` uses `purchase = buy` as synonym pair; **`V-12`** owns `borrow vs lend` and shop/library transaction roles (`cashier`, `receipt`, `librarian`). |

### Six Cross-Module Gaps Addressed
1. **Production Balance:** Every single lesson (`V-02`–`V-12`) now includes **typed recall/spelling** (dictation, apostrophe typing, prefix+root joining, cloze word typing, idiom keyword completion) alongside varied selected-response formats (`MCQ`, `Odd One Out`, `Context Replacement`, `Pair Check`, `Spot the Mistake`).
2. **Reading Cloze Readiness:** `V-07` and `V-12` introduce multi-sentence mini-passage cloze items (bridging isolated sentences to Primary 3 comprehension cloze).
3. **Rule-to-Application Alignment:** Every concept assessed in Phase 6 is explicitly taught in Phases 1–3, **without reusing the exact words or sentences** in Phase 6.
4. **Spelling Rules Inside Morphology (`V-03`, `V-04`, `V-05`, `V-10`):** Teaches actual orthographic rules (`drop e`, `double consonant`, `y → i`, single-`l` `-ful`, keeping both letters at compound joins).
5. **P3 Suitability Fix (`V-02`, `V-11`):** Removes P2 text (`V-11`) and moves upper-primary homophones (`principal/principle`, `stationary/stationery`) out of `V-02` core into optional extension notes so 8–9-year-olds master `there/their/they're`, `to/too/two`, `see/sea`, `hear/here`, `pair/pear`, `piece/peace`, `flour/flower` cleanly first.
6. **Honest 3-Part Progress & Retention:** Every lesson separates **Lesson Completion**, **Today's Performance**, and **Later Retention (Locked until 2+ days later)**.

---

## 3. Proposed 12-Lesson Learning Progression

| Tier | Lesson | Focus Skill | Sitting Split (Total Time) | Intentional Spiral Links | Typed Production Focus |
| --- | --- | --- | --- | --- | --- |
| **Tier 1: Word Meaning** | **V-01** *(Pilot Complete)* | Synonyms & Antonyms | ~28 min (11 + 17) | Foundation | Typed spelling (`quiet`, `empty`, `repair`, `polite`) + typed antonyms (`fix`, `tight`) |
| **Tier 1: Word Meaning** | **V-02** Homophones & Confused | Sound-alike spelling & grammar choices | ~27 min (11 + 16) | Contrast meaning via context | Typed homophone fill-in (`there/their`, `wear`, `flour`, `blew`) |
| **Tier 2: Word Structure** | **V-03** Compound Words | Joining 2 whole words cleanly | ~25 min (10 + 15) | Semantic combining | Typed compound assembly (`cupboard`, `classroom`, `popcorn`) |
| **Tier 2: Word Structure** | **V-04** Prefixes & Suffixes | Affixes (`un-`, `re-`, `dis-`, `im-`, `mis-`, `-ful`, `-less`, `-ly`) | ~27 min (11 + 16) | Links `un-` opposites back to `V-01` | Typed derived words (`careful`, `rewrite`, `useless`, `softly`) |
| **Tier 2: Word Structure** | **V-05** Word Families & Roots | Root extraction, word roles & spelling changes | ~27 min (11 + 16) | Builds directly on `V-04` affixes | Typed inflections (`swimmer`, `happiness`, `baker`, `teacher`) |
| **Tier 2: Word Structure** | **V-06** Contractions | Shortening/expanding & apostrophe placement | ~25 min (10 + 15) | Distinguishes `it's` from homophones (`V-02`) | Typed apostrophe contractions (`don't`, `can't`, `won't`, `he's`) |
| **Tier 3: Context & Choice** | **V-07** Contextual Vocabulary | 4 clue strategies & mini-passage cloze | ~28 min (12 + 16) | Applies synonyms/antonyms (`V-01`) as clues | Typed word inference (`famished`, `soaked`, `timid`, `shivered`) |
| **Tier 3: Context & Choice** | **V-08** Emotions, Actions & Traits | Exact feelings, action verbs & trait proof | ~28 min (11 + 17) | Uses context clues (`V-07`) to match traits | Typed mood/trait spelling (`nervous`, `honest`, `tiptoed`, `greedy`) |
| **Tier 3: Context & Choice** | **V-09** Descriptive Words & Similes | Five senses, replacing plain words & similes | ~27 min (11 + 16) | Pairs feelings (`V-08`) with sensory detail | Typed sensory & simile words (`sticky`, `crunchy`, `golden`, `ice`) |
| **Tier 4: Spelling & Usage** | **V-10** Commonly Misspelled Words | Mnemonics, chunks, silent & double letters | ~28 min (11 + 17) | Revisits root/affix spelling (`V-04`/`V-05`) | Heavy dictation & proofreading (`tomorrow`, `believe`, `Wednesday`, `knee`) |
| **Tier 4: Spelling & Usage** | **V-11** Idioms & Expressions | Figurative vs literal meaning in stories | ~26 min (11 + 15) | Reads story clues (`V-07`) for figurative fit | Typed expression completion (`hand`, plus idiom recall) |
| **Tier 4: Spelling & Usage** | **V-12** Everyday Situations | Real-world Singapore places & dialogue (`borrow/lend`) | ~27 min (11 + 16) | Integrates polite words, spelling & context | Typed situational words (`receipt`, `queue`, `clinic`, `lend`) |

---

## 4. Cross-Lesson Vocabulary & Fresh Assessment Matrix (Zero Leakage)

| Lesson | Core & Guided Words (Phases 1–3) | Play, Practice & Spelling Words (Phases 4–5) | Fresh Unseen Assessment Pool (Phase 6) |
| --- | --- | --- | --- |
| **V-01** | `happy/glad/sad`, `large/huge/tiny/small`, `noisy/loud/quiet`, `tidy/neat/messy`, temperature scale, `shut/close/open`, `brave/afraid`, `tall/long`, `start/begin`, `kind/unkind`, `fast/slow` | `polite/courteous/rude`, `damp/dry`, `empty/full`, `repair/fix/break`, `shallow/deep`, `buy/purchase/sell`, `soft/hard`, `rough/smooth`, `cheerful/gloomy`, `pleased`; **Spell:** `quiet, empty, repair, polite` | `wealthy/rich`, `narrow/wide`, `frightened/scared`, `ancient/modern`, `assist/help`, `loose/tight` |
| **V-02** | `sea/see`, `hear/here`, `there/their/they're`, `to/too/two`, `one/won`, `pair/pear`, `piece/peace` | `flour/flower`, `sun/son`, `sail/sale`, `wear/where`, `meat/meet`, `hole/whole`, `hour/our`; **Spell:** `there, their, wear, flour` | `knight/night`, `tail/tale`, `right/write`, `ate/eight`, `week/weak`, `blew/blue` |
| **V-03** | `sunflower`, `rainbow`, `butterfly`, `cupboard`, `classroom`, `backpack`, `teapot`, `football`, `notebook`, `watermelon` | `toothbrush`, `playground`, `blackboard`, `pancake`, `bedroom`, `waterfall`, `bookshop`, `goldfish`, `moonlight`, `armchair`; **Spell:** `cupboard, classroom, backpack, sunshine` | `lighthouse`, `earring`, `windmill`, `keyboard`, `handbag`, `popcorn`, `waiter` *(non-compound)* |
| **V-04** | `unhappy`, `replay`, `dislike`, `impossible`, `misspell`, `careful`, `fearless`, `neatly`, `baker` | `unfair`, `recheck`, `disappear`, `impolite`, `misplace`, `helpful`, `helpless`, `loudly`, `painter`; **Spell:** `careful, rewrite, useless, slowly` | `untidy`, `reuse`, `dishonest`, `colourful`, `hopeless`, `softly` |
| **V-05** | `play` (`playing, playful, player`), `kind` (`kinder, kindly, kindness, unkind`), `help` (`helper, helpful, helpless, helplessness`), `bake` (`baker, baking`), `swim` (`swimmer, swimming`), `guitar` (`guitarist`) | `act` (`actor, action`), `sing` (`singer, singing`), `clean` (`cleaner, cleanly`), `happy` (`happiness, happily`), `paint` (`painter, painting`); **Spell:** `swimmer, happiness, baker, helpful` | `fair` (`unfairly`), `art` (`artist`), `care` (`carelessness`), `dark` (`darkness`), `run` (`runners`), `teach` (`teacher`) |
| **V-06** | `I'm`, `she's`, `we're`, `don't`, `isn't`, `can't`, `won't`, `it's` vs `its` | `didn't`, `doesn't`, `I'll`, `they've`, `we'll`, `wasn't`, `haven't`, `you're`; **Spell:** `don't, can't, won't, didn't` | `aren't`, `hasn't`, `they're`, `couldn't`, `shouldn't`, `he's` |
| **V-07** | `fragile`, `famished`, `timid`, `utensils`, `exhausted`, `downpour`, `arid`, `spacious`, `soaring`, `crowded`, `livestock` | `parched`, `trembling`, `drowsy`, `vanish`, `soaked`, `sturdy`, `fierce`; **Spell:** `famished, soaked, timid, sturdy` | `drenched`, `curious`, `peeked`, `mysterious`, `beneath`, `shivered` |
| **V-08** | `thrilled`, `nervous`, `furious`, `relieved`, `tiptoed`, `dashed`, `whispered`, `glanced`, `generous`, `honest`, `patient` | `anxious`, `disappointed`, `muttered`, `strolled`, `considerate`, `beamed`, `sobbed`, `proud`; **Spell:** `nervous, honest, generous, tiptoed` | `delighted`, `jealous`, `gazed`, `clumsy`, `courageous`, `greedy` |
| **V-09** | `fragrant`, `sparkling`, `fluffy`, `crispy`, `crunchy`, `velvety`, `sticky`, `booming`, `tangy`, `sweet`, `rustling`, `gentle` *(mild force/manner)*, `as light as a feather`, `as soft as cotton`, `as sweet as honey`, `as busy as a bee`, `as quiet as a mouse` | `crusty`, `golden`, `creamy`, `sizzling`, `icy`, `as white as snow`; **Spell:** `sticky, crunchy, golden, gentle` | `slippery`, `bitter`, `shining`, `as flat as a pancake`, `as strong as an ox`, `ice` (`as cold as ice`) |
| **V-10** | `separate`, `necessary`, `Wednesday`, `friend`, `because`, `listen`, `ceiling` | `tomorrow`, `different`, `climb`, `island`, `believe`, `library`, `know`, `write`; **Spell:** `tomorrow, believe, Wednesday, library` | `surprise`, `February`, `favourite`, `chocolate`, `knee`, `receive` |
| **V-11** | `a piece of cake`, `under the weather`, `all ears`, `once in a blue moon` | `spill the beans`, `break a leg`, `on cloud nine`, `hit the nail on the head`; **Spell/Complete:** `weather, ears, secret, moon` | `raining cats and dogs`, `butterflies in my stomach`, `cost an arm and a leg`, `green thumb`, `in hot water`, `hand` (`lend a helping hand`) |
| **V-12** | `librarian`, `shelf`, `due date`, `borrow` vs `lend`, `cashier`, `receipt`, `trolley`, `change`, `patient`, `thermometer`, `nurse`, `medicine`, `queue`, `fare card` | `appointment`, `bandage`, `fever`, `price tag`, `escalator`, `counter`, `bookmark`, `checkout`, `passengers`, `priority seat`; **Spell:** `receipt, borrow, queue, clinic` | `waiting room`, `aisle`, `fine` (library fee), `alight` (bus/MRT), `coins`, `lend` |

---

## 5. Individual Content Specification Index
- [V01_CONTENT_SPEC.md](./V01_CONTENT_SPEC.md) *(Approved Pilot)*
- [V02_CONTENT_SPEC.md](./specs/V02_CONTENT_SPEC.md) — Homophones & Confused Words
- [V03_CONTENT_SPEC.md](./specs/V03_CONTENT_SPEC.md) — Compound Words
- [V04_CONTENT_SPEC.md](./specs/V04_CONTENT_SPEC.md) — Prefixes & Suffixes
- [V05_CONTENT_SPEC.md](./specs/V05_CONTENT_SPEC.md) — Word Families & Root Words
- [V06_CONTENT_SPEC.md](./specs/V06_CONTENT_SPEC.md) — Contractions & Expanded Forms
- [V07_CONTENT_SPEC.md](./specs/V07_CONTENT_SPEC.md) — Contextual Vocabulary
- [V08_CONTENT_SPEC.md](./specs/V08_CONTENT_SPEC.md) — Emotions, Actions & Personalities
- [V09_CONTENT_SPEC.md](./specs/V09_CONTENT_SPEC.md) — Descriptive Words & Expressions
- [V10_CONTENT_SPEC.md](./specs/V10_CONTENT_SPEC.md) — Commonly Misspelled Words
- [V11_CONTENT_SPEC.md](./specs/V11_CONTENT_SPEC.md) — Idioms & Simple Expressions
- [V12_CONTENT_SPEC.md](./specs/V12_CONTENT_SPEC.md) — Vocabulary for Everyday Situations
