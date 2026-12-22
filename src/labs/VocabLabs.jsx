import { useState } from 'react';
import { SceneImage } from '../components/SceneImage';

/* Reusable interactive pill-choice lab helper */
function PillChoiceLab({ prompt, items, successMsg }) {
  const [picked, setPicked] = useState({});
  const allDone = items.every((it) => picked[it.id] === it.answer);

  return (
    <div>
      <p className="small-label">{prompt}</p>
      <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
        {items.map((it) => {
          const val = picked[it.id];
          const ok = val === it.answer;
          return (
            <div
              key={it.id}
              style={{
                background: '#fff',
                border: '1.5px solid #e2e8f0',
                borderRadius: 12,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{it.stem}</div>
              <div className="lab-pill-row" style={{ marginTop: 0 }}>
                {it.options.map((opt) => {
                  const active = val === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`word-tile ${active ? (ok ? 'is-placed' : '') : ''}`}
                      style={
                        active && !ok
                          ? { borderColor: '#d97706', background: '#fffbeb', color: '#b45309' }
                          : active && ok
                            ? { borderColor: '#059669', background: '#ecfdf5', color: '#047857' }
                            : undefined
                      }
                      onClick={() => setPicked((p) => ({ ...p, [it.id]: opt }))}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {val && !ok ? (
                <div className="small-label" style={{ color: '#b45309', marginTop: 6 }}>
                  ↻ Try another option — {it.hint}
                </div>
              ) : null}
              {ok ? (
                <div className="small-label" style={{ color: '#047857', marginTop: 6 }}>
                  ✓ {it.okNote}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {allDone ? <div className="exam-callout is-correct" style={{ marginTop: 12 }}>✓ {successMsg}</div> : null}
    </div>
  );
}

/* 1. V-01 Synonym & Antonym Seesaw Block Sorter */
function SynonymAntonymLab() {
  return (
    <PillChoiceLab
      prompt="Sort and match the Primary 3 synonym or antonym block for each word:"
      items={[
        { id: 'sa1', stem: 'SYNONYM (= same) for "cautious":', options: ['careful', 'reckless', 'clumsy'], answer: 'careful', hint: 'Synonym means same meaning.', okNote: 'cautious = careful!' },
        { id: 'sa2', stem: 'ANTONYM (↔ opposite) for "generous":', options: ['selfish', 'kind', 'polite'], answer: 'selfish', hint: 'Opposite of willing to share.', okNote: 'generous ↔ selfish!' },
        { id: 'sa3', stem: 'SYNONYM (= same) for "magnificent":', options: ['splendid', 'ordinary', 'tiny'], answer: 'splendid', hint: 'Both mean grand and wonderful.', okNote: 'magnificent = splendid!' },
      ]}
      successMsg="Awesome! You balanced every synonym and antonym block!"
    />
  );
}

/* 2. V-02 Homophones & Confused Words */
function HomophonePickLab() {
  return (
    <PillChoiceLab
      prompt="Tap the right sound-alike word block to complete each sentence:"
      items={[
        { id: 'hm1', stem: '1. We bought envelopes and pens at the ___ shop.', options: ['stationery', 'stationary'], answer: 'stationery', hint: '"e" for envelopes!', okNote: 'stationery = paper & pens!' },
        { id: 'hm2', stem: '2. They hung ___ raincoats neatly over ___.', options: ['their / there', "they're / their", 'there / their'], answer: 'their / there', hint: 'Belonging = their; place = there.', okNote: 'their (belongs to them) / there (place)!' },
        { id: 'hm3', stem: '3. Tell me ___ we are having a picnic today.', options: ['whether', 'weather'], answer: 'whether', hint: 'Choosing between yes or no.', okNote: 'whether = choice!' },
      ]}
      successMsg="Spot on! Sound-alike words cannot trick you!"
    />
  );
}

/* 3. V-03 Interactive Compound Word Block Snapper */
function CompoundBuilderLab() {
  const leftBlocks = ['sun', 'rain', 'note', 'butter'];
  const rightBlocks = ['fly', 'book', 'flower', 'coat'];
  const validMap = {
    'sun+flower': 'sunflower',
    'rain+coat': 'raincoat',
    'note+book': 'notebook',
    'butter+fly': 'butterfly',
  };

  const [selLeft, setSelLeft] = useState(null);
  const [selRight, setSelRight] = useState(null);
  const [solved, setSolved] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const trySnap = (l, r) => {
    if (!l || !r) return;
    const key = `${l}+${r}`;
    if (validMap[key]) {
      const word = validMap[key];
      if (!solved.includes(word)) setSolved((p) => [...p, word]);
      setFeedback({ ok: true, msg: `✓ Snapped! ${l} + ${r} = ${word}` });
      setSelLeft(null);
      setSelRight(null);
    } else {
      setFeedback({ ok: false, msg: `↻ "${l}${r}" is not a target compound word — try another pair!` });
      setSelLeft(null);
      setSelRight(null);
    }
  };

  return (
    <div>
      <p className="small-label">Block Game: Tap one Left Block and one Right Block to snap 4 compound words!</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 10 }}>
        <div style={{ background: '#fff', border: '1.5px solid #ddd6fe', borderRadius: 12, padding: 10 }}>
          <div className="small-label" style={{ color: '#6d28d9', marginBottom: 6 }}>1. Left Blocks</div>
          <div className="tile-bank" style={{ marginTop: 0 }}>
            {leftBlocks.map((w) => (
              <button
                key={w}
                type="button"
                className={`word-tile ${selLeft === w ? 'is-placed' : ''}`}
                onClick={() => {
                  setSelLeft(w);
                  setFeedback(null);
                  if (selRight) trySnap(w, selRight);
                }}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
        <div style={{ background: '#fff', border: '1.5px solid #a7f3d0', borderRadius: 12, padding: 10 }}>
          <div className="small-label" style={{ color: '#047857', marginBottom: 6 }}>2. Right Blocks</div>
          <div className="tile-bank" style={{ marginTop: 0 }}>
            {rightBlocks.map((w) => (
              <button
                key={w}
                type="button"
                className={`word-tile ${selRight === w ? 'is-placed' : ''}`}
                onClick={() => {
                  setSelRight(w);
                  setFeedback(null);
                  if (selLeft) trySnap(selLeft, w);
                }}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </div>

      {solved.length > 0 ? (
        <div className="tile-drop-line" style={{ marginTop: 10 }}>
          {solved.map((w) => (
            <span key={w} className="word-tile is-placed" style={{ borderColor: '#059669', background: '#ecfdf5', color: '#047857' }}>
              ✓ {w}
            </span>
          ))}
        </div>
      ) : null}

      {feedback ? (
        <div className={`exam-callout ${feedback.ok ? 'is-correct' : 'is-retry'}`} style={{ marginTop: 10 }}>
          {feedback.msg}
        </div>
      ) : null}
    </div>
  );
}

/* 4. V-04 Prefix + Root Block Machine */
function AffixMakerLab() {
  return (
    <PillChoiceLab
      prompt="Pick the right prefix or suffix block to build each Primary 3 word:"
      items={[
        { id: 'af1', stem: 'Not possible → ___possible', options: ['im-', 'un-', 'dis-'], answer: 'im-', hint: 'Words starting with "p" often take im-.', okNote: 'impossible = not possible!' },
        { id: 'af2', stem: 'Spell wrongly → ___spell', options: ['mis-', 're-', 'im-'], answer: 'mis-', hint: 'Which prefix means "wrongly"?', okNote: 'misspell = spell wrongly!' },
        { id: 'af3', stem: 'Without fear → fear___', options: ['-less', '-ful', '-ly'], answer: '-less', hint: 'Which suffix means "without"?', okNote: 'fearless = without fear!' },
      ]}
      successMsg="Well done! You mastered Primary 3 prefixes and suffixes."
    />
  );
}

/* 5. V-05 Word Families & Root Words */
function RootTreeLab() {
  return (
    <PillChoiceLab
      prompt="Find the root word or pick the right word-family member:"
      items={[
        { id: 'rt1', stem: 'Root word of "unhappily":', options: ['happy', 'unhappy', 'happily'], answer: 'happy', hint: 'Peel off "un-" and "-ly".', okNote: 'happy is the base root word!' },
        { id: 'rt2', stem: 'The ___ baked warm bread. (root: bake)', options: ['baker', 'baking', 'baked'], answer: 'baker', hint: 'We need the person who bakes.', okNote: 'baker = person who bakes!' },
        { id: 'rt3', stem: 'Thank you for your ___. (root: kind)', options: ['kindness', 'kindly', 'unkind'], answer: 'kindness', hint: 'We need the naming word (noun).', okNote: 'kindness!' },
      ]}
      successMsg="Brilliant! Every word family grows from one clear root."
    />
  );
}

/* 6. V-06 Contractions & Expanded Forms */
function ContractionFlipLab() {
  const pairs = [
    { id: 'c1', full: 'do not', short: "don't" },
    { id: 'c2', full: 'will not', short: "won't" },
    { id: 'c3', full: 'they are', short: "they're" },
    { id: 'c4', full: 'it is', short: "it's" },
  ];
  const [flipped, setFlipped] = useState([]);
  const flip = (id) => setFlipped((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div>
      <p className="small-label">Tap each card to flip between the expanded form and its contraction:</p>
      <div className="lab-pill-row" style={{ marginTop: 10 }}>
        {pairs.map((p) => {
          const isShort = flipped.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              className={`word-tile ${isShort ? 'is-placed' : ''}`}
              onClick={() => flip(p.id)}
            >
              {isShort ? `${p.full} → ${p.short}` : p.full}
            </button>
          );
        })}
      </div>
      {flipped.length === pairs.length ? (
        <div className="exam-callout is-correct" style={{ marginTop: 12 }}>
          ✓ Notice how the apostrophe (’) sits right where the missing letters were!
        </div>
      ) : null}
    </div>
  );
}

/* 7. V-07 Contextual Vocabulary */
function ContextDetectiveLab() {
  return (
    <PillChoiceLab
      prompt="Use the sentence clues to unlock each meaning:"
      items={[
        { id: 'cx1', stem: '"The glass vase is fragile, so hold it gently." "Fragile" means:', options: ['easily broken', 'very loud', 'soft and furry'], answer: 'easily broken', hint: 'Why must you hold glass gently?', okNote: 'fragile = easily broken!' },
        { id: 'cx2', stem: '"Unlike his timid sister, Leo is bold." "Timid" means:', options: ['shy', 'brave', 'tall'], answer: 'shy', hint: '"Unlike" gives the opposite of bold.', okNote: 'timid = shy!' },
      ]}
      successMsg="Great detective work! Context clues always point to the answer."
    />
  );
}

/* 8. V-08 Emotions, Actions & Personalities */
function EmotionMatcherLab() {
  return (
    <PillChoiceLab
      prompt="Pick the most exact word for each feeling, action or trait:"
      items={[
        { id: 'em1', stem: 'Walked very quietly past the baby:', options: ['tiptoed', 'stomped', 'dashed'], answer: 'tiptoed', hint: 'Quiet steps on your toes.', okNote: 'tiptoed!' },
        { id: 'em2', stem: 'Always shares snacks with friends:', options: ['generous', 'grumpy', 'careless'], answer: 'generous', hint: 'Happy to share.', okNote: 'generous!' },
        { id: 'em3', stem: 'Felt happy after a worry was over:', options: ['relieved', 'furious', 'anxious'], answer: 'relieved', hint: 'No longer worried.', okNote: 'relieved!' },
      ]}
      successMsg="Wonderful! Exact words bring characters to life."
    />
  );
}

/* 9. V-09 Descriptive Words & Expressions */
function VividUpgradeLab() {
  return (
    <PillChoiceLab
      prompt="Upgrade plain words with vivid sense details and similes:"
      items={[
        { id: 'vv1', stem: 'Upgrade "nice" flowers (smell):', options: ['fragrant blossoms', 'loud blossoms', 'hard blossoms'], answer: 'fragrant blossoms', hint: 'Pick a smell word.', okNote: 'fragrant blossoms!' },
        { id: 'vv2', stem: 'As light as a ___:', options: ['feather', 'boulder', 'hammer'], answer: 'feather', hint: 'Pick something easy to lift.', okNote: 'as light as a feather!' },
        { id: 'vv3', stem: 'Sound of dry leaves under shoes:', options: ['crunching', 'sweet', 'sparkling'], answer: 'crunching', hint: 'Pick a sound word.', okNote: 'crunching!' },
      ]}
      successMsg="Your writing sounds vivid and colourful!"
    />
  );
}

/* 10. V-10 Letter-Tile Spelling Puzzle + Fixer */
function SpellingFixLab() {
  const letters = ['S', 'E', 'P', 'A', 'R', 'A', 'T', 'E'];
  const scrambled = ['P', 'A', 'S', 'E', 'T', 'E', 'R', 'A'];
  const [picked, setPicked] = useState([]);
  const [puzzleStatus, setPuzzleStatus] = useState(null);

  const toggleLetter = (i) => {
    setPuzzleStatus(null);
    setPicked((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const checkWord = () => {
    const built = picked.map((i) => scrambled[i]).join('');
    setPuzzleStatus(built === letters.join('') ? 'ok' : 'retry');
  };

  return (
    <div>
      <p className="small-label">Word Puzzle: Tap the letter tiles in order to spell the tricky word meaning "keep apart" (Hint: there is "a rat" inside!):</p>
      <div className="tile-bank" style={{ marginTop: 8 }}>
        {scrambled.map((ch, i) => {
          const used = picked.includes(i);
          return (
            <button
              key={`${ch}-${i}`}
              type="button"
              className={`word-tile ${used ? 'is-used' : ''}`}
              disabled={used}
              onClick={() => toggleLetter(i)}
            >
              {ch}
            </button>
          );
        })}
      </div>
      <div className="tile-drop-line" style={{ marginTop: 8 }}>
        {picked.length === 0 ? (
          <span className="small-label">Tap letter tiles above to spell the 8-letter word…</span>
        ) : (
          picked.map((idx) => (
            <button key={`sp-${idx}`} type="button" className="word-tile is-placed" onClick={() => toggleLetter(idx)}>
              {scrambled[idx]}
            </button>
          ))
        )}
      </div>
      <div className="lab-pill-row" style={{ marginTop: 8 }}>
        <button type="button" className="btn btn-primary btn-sm" disabled={picked.length !== letters.length} onClick={checkWord}>
          Check Spelling
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => { setPicked([]); setPuzzleStatus(null); }}>
          Clear Tiles
        </button>
      </div>
      {puzzleStatus === 'ok' ? <div className="exam-callout is-correct" style={{ marginTop: 10 }}>✓ Perfect! S-E-P-A-R-A-T-E (sep-A-RAT-e)!</div> : null}
      {puzzleStatus === 'retry' ? <div className="exam-callout is-retry" style={{ marginTop: 10 }}>↻ Not quite — remember: S-E-P-A-R-A-T-E!</div> : null}
    </div>
  );
}

/* 11. V-11 Idioms & Simple Expressions */
function IdiomMeaningLab() {
  return (
    <PillChoiceLab
      prompt="Match each idiom to its real meaning:"
      items={[
        { id: 'id1', stem: '"a piece of cake"', options: ['very easy', 'very hungry', 'very messy'], answer: 'very easy', hint: 'Think of an easy quiz.', okNote: 'very easy!' },
        { id: 'id2', stem: '"hit the nail on the head"', options: ['be exactly right', 'hurt your thumb', 'build a shelf'], answer: 'be exactly right', hint: 'Spot-on answer!', okNote: 'be exactly right!' },
        { id: 'id3', stem: '"under the weather"', options: ['feeling slightly sick', 'carrying an umbrella', 'watching rain'], answer: 'feeling slightly sick', hint: 'Not feeling 100% well.', okNote: 'feeling slightly sick!' },
      ]}
      successMsg="Super! You decoded every idiom."
    />
  );
}

/* 12. V-12 Vocabulary for Everyday Situations (with Scene Image Item Selection!) */
function SituationWordsLab() {
  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <SceneImage src="./assets/market-scene.jpg" alt="Busy market scene for selecting everyday vocabulary" />
      </div>
      <PillChoiceLab
        prompt="Look at the market scene and pick the right everyday word for each situation:"
        items={[
          { id: 'st1', stem: 'After paying at the counter, the cashier hands you a ___:', options: ['receipt', 'thermometer', 'shelf'], answer: 'receipt', hint: 'Paper slip showing what you paid.', okNote: 'receipt!' },
          { id: 'st2', stem: 'At the library, you ___ a storybook to read at home:', options: ['borrow', 'lend', 'sell'], answer: 'borrow', hint: 'Take it and return it later.', okNote: 'borrow!' },
          { id: 'st3', stem: 'Customers wait in a neat ___ before paying:', options: ['queue', 'menu', 'drawer'], answer: 'queue', hint: 'A line of people waiting.', okNote: 'queue!' },
        ]}
        successMsg="Great! You selected every everyday word accurately."
      />
    </div>
  );
}

export function VocabLab({ type }) {
  switch (type) {
    case 'synonym-antonym':
      return <SynonymAntonymLab />;
    case 'homophone-pick':
      return <HomophonePickLab />;
    case 'compound-builder':
      return <CompoundBuilderLab />;
    case 'affix-maker':
      return <AffixMakerLab />;
    case 'root-tree':
      return <RootTreeLab />;
    case 'contraction-flip':
      return <ContractionFlipLab />;
    case 'context-detective':
      return <ContextDetectiveLab />;
    case 'emotion-matcher':
      return <EmotionMatcherLab />;
    case 'vivid-upgrade':
      return <VividUpgradeLab />;
    case 'spelling-fix':
      return <SpellingFixLab />;
    case 'idiom-meaning':
      return <IdiomMeaningLab />;
    case 'situation-words':
      return <SituationWordsLab />;
    default:
      return null;
  }
}
