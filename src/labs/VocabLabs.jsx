import { useState } from 'react';
import { playSound } from '../utils/sound';

/* 1. V-01 Word Magnet Sorter (Same vs Opposite) */
function SynonymAntonymLab({ soundEnabled = true }) {
  const cards = [
    { id: 'c1', word: 'glad (for happy)', bucket: 'same' },
    { id: 'c2', word: 'tiny (for giant)', bucket: 'opp' },
    { id: 'c3', word: 'cautious (for careful)', bucket: 'same' },
    { id: 'c4', word: 'selfish (for generous)', bucket: 'opp' },
  ];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState(null);
  const done = idx >= cards.length;
  const cur = cards[idx];

  const sortTo = (bucket) => {
    if (!cur) return;
    if (cur.bucket === bucket) {
      playSound(idx === cards.length - 1 ? 'celebrate' : 'correct', soundEnabled);
      setMsg({ ok: true, text: `✓ Nice! "${cur.word}" goes in ${bucket === 'same' ? 'SAME (=)' : 'OPPOSITE (↔)'}!` });
      setIdx((i) => i + 1);
    } else {
      playSound('retry', soundEnabled);
      setMsg({ ok: false, text: '↻ Oops! Think: do those two words mean the same or the opposite?' });
    }
  };

  return (
    <div>
      <p className="small-label">Sort each word card into the right magnet bucket ({Math.min(idx, cards.length)}/{cards.length}):</p>
      {!done ? (
        <div style={{ textAlign: 'center', margin: '12px 0' }}>
          <div className="anim-card is-amber anim-pop" style={{ display: 'inline-block', fontSize: 18 }}>
            🏷️ {cur.word}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
            <button type="button" className="btn btn-primary" onClick={() => sortTo('same')}>
              = SAME (Synonym)
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => sortTo('opp')}>
              ↔ OPPOSITE (Antonym)
            </button>
          </div>
        </div>
      ) : (
        <div className="exam-callout is-correct" style={{ marginTop: 10 }}>
          🎉 All 4 cards sorted! You know Synonyms (=) and Antonyms (↔)!
        </div>
      )}
      {msg && !done ? <div className={`exam-callout ${msg.ok ? 'is-correct' : 'is-retry'}`} style={{ marginTop: 8 }}>{msg.text}</div> : null}
    </div>
  );
}

/* 2. V-02 Tap-to-Fill Story Slots (Homophones) */
function HomophonePickLab({ soundEnabled = true }) {
  const [slot1, setSlot1] = useState(null);
  const [slot2, setSlot2] = useState(null);
  const [activeSlot, setActiveSlot] = useState(1);
  const bank = ['see', 'sea', 'hear', 'here'];

  const pickWord = (w) => {
    playSound('tap', soundEnabled);
    if (activeSlot === 1) {
      setSlot1(w);
      setActiveSlot(2);
    } else {
      setSlot2(w);
    }
  };

  const bothFilled = slot1 && slot2;
  const isPerfect = slot1 === 'see' && slot2 === 'sea';

  return (
    <div>
      <p className="small-label">Tap a blank slot in the story, then tap the matching sound-alike word:</p>
      <div className="tile-drop-line" style={{ marginTop: 10, fontSize: 17, fontWeight: 800, justifyContent: 'center' }}>
        <span>“I can</span>
        <button type="button" className={`word-tile ${activeSlot === 1 ? 'is-placed' : ''}`} onClick={() => setActiveSlot(1)}>
          {slot1 || '___ (1)'}
        </button>
        <span>a sailboat on the blue</span>
        <button type="button" className={`word-tile ${activeSlot === 2 ? 'is-placed' : ''}`} onClick={() => setActiveSlot(2)}>
          {slot2 || '___ (2)'}
        </button>
        <span>!”</span>
      </div>
      <div className="tile-bank" style={{ marginTop: 10, justifyContent: 'center' }}>
        {bank.map((w) => (
          <button key={w} type="button" className="word-tile" onClick={() => pickWord(w)}>
            {w}
          </button>
        ))}
      </div>
      {bothFilled ? (
        isPerfect ? (
          <div className="exam-callout is-correct" style={{ marginTop: 10 }}>✓ Perfect! You SEE with eyes, and boats sail on the SEA!</div>
        ) : (
          <div className="exam-callout is-retry" style={{ marginTop: 10 }}>↻ Check again! Slot 1 = eyes (see), Slot 2 = ocean (sea).</div>
        )
      ) : null}
    </div>
  );
}

/* 3. V-03 Compound Word Block Snapper */
function CompoundBuilderLab({ soundEnabled = true }) {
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
      playSound('correct', soundEnabled);
      if (!solved.includes(word)) setSolved((p) => [...p, word]);
      setFeedback({ ok: true, msg: `✓ Snapped! ${l} + ${r} = ${word}` });
      setSelLeft(null);
      setSelRight(null);
    } else {
      playSound('retry', soundEnabled);
      setFeedback({ ok: false, msg: `↻ "${l}${r}" doesn't snap — try another pair!` });
      setSelLeft(null);
      setSelRight(null);
    }
  };

  return (
    <div>
      <p className="small-label">Block Snapper: Tap 1 Left Block + 1 Right Block to build 4 compound words ({solved.length}/4):</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 10 }}>
        <div style={{ background: '#fff', border: '1.5px solid #bae6fd', borderRadius: 12, padding: 10 }}>
          <div className="small-label" style={{ color: '#0369a1', marginBottom: 6 }}>1. Left Blocks</div>
          <div className="tile-bank" style={{ marginTop: 0 }}>
            {leftBlocks.map((w) => (
              <button
                key={w}
                type="button"
                className={`word-tile ${selLeft === w ? 'is-placed' : ''}`}
                onClick={() => {
                  playSound('tap', soundEnabled);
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
                  playSound('tap', soundEnabled);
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
      {feedback ? <div className={`exam-callout ${feedback.ok ? 'is-correct' : 'is-retry'}`} style={{ marginTop: 10 }}>{feedback.msg}</div> : null}
    </div>
  );
}

/* 4. V-04 Word Train Builder (Prefixes & Suffixes) */
function AffixMakerLab({ soundEnabled = true }) {
  const targets = [
    { clue: 'Make a word meaning "NOT possible"', root: 'possible', part: 'im-', pos: 'front', result: 'impossible' },
    { clue: 'Make a word meaning "spell WRONGLY"', root: 'spell', part: 'mis-', pos: 'front', result: 'misspell' },
    { clue: 'Make a word meaning "WITHOUT fear"', root: 'fear', part: '-less', pos: 'back', result: 'fearless' },
  ];
  const parts = ['im-', 'mis-', '-less', '-ful'];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const cur = targets[idx];
  const ok = picked === cur.part;

  return (
    <div>
      <p className="small-label">Word Train ({idx + 1}/{targets.length}): {cur.clue}</p>
      <div className="tile-drop-line" style={{ marginTop: 10, justifyContent: 'center', fontSize: 18 }}>
        {cur.pos === 'front' ? <span className="anim-card is-rose">{picked || '___'}</span> : null}
        <span className="anim-card is-blue">{cur.root}</span>
        {cur.pos === 'back' ? <span className="anim-card is-amber">{picked || '___'}</span> : null}
      </div>
      <div className="tile-bank" style={{ marginTop: 10, justifyContent: 'center' }}>
        {parts.map((p) => (
          <button
            key={p}
            type="button"
            className={`word-tile ${picked === p ? 'is-placed' : ''}`}
            onClick={() => {
              setPicked(p);
              playSound(p === cur.part ? 'correct' : 'retry', soundEnabled);
            }}
          >
            {p}
          </button>
        ))}
      </div>
      {picked ? (
        ok ? (
          <div className="exam-callout is-correct" style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span>✓ Train built: <strong>{cur.result}</strong>!</span>
            {idx < targets.length - 1 ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setIdx(idx + 1); setPicked(null); }}>
                Next Train →
              </button>
            ) : null}
          </div>
        ) : (
          <div className="exam-callout is-retry" style={{ marginTop: 10 }}>↻ Not that carriage — try another prefix or suffix!</div>
        )
      ) : null}
    </div>
  );
}

/* 5. V-05 Root Word Scissors (Peel off prefix & suffix) */
function RootTreeLab({ soundEnabled = true }) {
  const [cutPre, setCutPre] = useState(false);
  const [cutSuf, setCutSuf] = useState(false);
  const done = cutPre && cutSuf;

  return (
    <div>
      <p className="small-label">✂️ Tap the prefix and suffix to snip them off and reveal the ROOT WORD:</p>
      <div className="tile-drop-line" style={{ marginTop: 10, justifyContent: 'center', gap: 8 }}>
        <button
          type="button"
          className={`word-tile ${cutPre ? 'is-used' : ''}`}
          onClick={() => { playSound('tap', soundEnabled); setCutPre(true); }}
        >
          {cutPre ? '✂️ un-' : 'un- (snip!)'}
        </button>
        <span className="anim-card is-green" style={{ fontSize: 20 }}>happy</span>
        <button
          type="button"
          className={`word-tile ${cutSuf ? 'is-used' : ''}`}
          onClick={() => { playSound('tap', soundEnabled); setCutSuf(true); }}
        >
          {cutSuf ? '✂️ -ness' : '-ness (snip!)'}
        </button>
      </div>
      {done ? (
        <div className="exam-callout is-correct" style={{ marginTop: 10 }}>
          ✓ Snipped! The base root word inside “unhappiness” is <strong>happy</strong>!
        </div>
      ) : null}
    </div>
  );
}

/* 6. V-06 Pop-the-Letter Contraction Machine */
function ContractionFlipLab({ soundEnabled = true }) {
  const items = [
    { id: 'c1', left: 'do + n', pop: 'o', right: 't', result: "don't" },
    { id: 'c2', left: 'I + ', pop: 'a', right: 'm', result: "I'm" },
    { id: 'c3', left: 'is + n', pop: 'o', right: 't', result: "isn't" },
  ];
  const [popped, setPopped] = useState([]);

  const popIt = (id) => {
    playSound('correct', soundEnabled);
    setPopped((p) => (p.includes(id) ? p : [...p, id]));
  };

  return (
    <div>
      <p className="small-label">💥 Tap the red letter in each word pair to pop it out and drop the apostrophe (’):</p>
      <div className="lab-pill-row" style={{ marginTop: 10 }}>
        {items.map((it) => {
          const done = popped.includes(it.id);
          return (
            <button
              key={it.id}
              type="button"
              className="word-tile"
              style={done ? { borderColor: '#059669', background: '#ecfdf5', color: '#047857' } : undefined}
              onClick={() => popIt(it.id)}
            >
              {done ? `✓ ${it.result}` : (
                <span>
                  {it.left}<span style={{ color: '#e11d48', textDecoration: 'underline' }}>{it.pop}</span>{it.right}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {popped.length === items.length ? (
        <div className="exam-callout is-correct" style={{ marginTop: 10 }}>
          🎉 All 3 popped! The apostrophe (’) replaces the popped-out letter!
        </div>
      ) : null}
    </div>
  );
}

/* 7. V-07 Tap-the-Clue Sentence Detective */
function ContextDetectiveLab({ soundEnabled = true }) {
  const words = ['The', 'glass', 'vase', 'is', 'fragile,', 'so', 'hold', 'it', 'gently.'];
  const clues = new Set(['hold', 'it', 'gently.']);
  const [picked, setPicked] = useState([]);
  const [hintMsg, setHintMsg] = useState(null);

  const tapWord = (w) => {
    if (clues.has(w)) {
      playSound('correct', soundEnabled);
      setPicked((p) => (p.includes(w) ? p : [...p, w]));
      setHintMsg(null);
    } else {
      playSound('retry', soundEnabled);
      setHintMsg(`"${w}" is not a clue for "fragile". Look for words showing how to handle the vase.`);
    }
  };

  const foundAll = picked.length === clues.size;

  return (
    <div>
      <p className="small-label">🔍 Tap the 3 clue words in the sentence that tell you what “fragile” means:</p>
      <div className="tile-drop-line" style={{ marginTop: 10, justifyContent: 'center' }}>
        {words.map((w, i) => {
          const isClue = picked.includes(w);
          return (
            <button
              key={`${w}-${i}`}
              type="button"
              className={`word-tile ${isClue ? 'is-placed' : ''}`}
              style={isClue ? { background: '#fef08a', borderColor: '#eab308', color: '#854d0e' } : undefined}
              onClick={() => tapWord(w)}
            >
              {w}
            </button>
          );
        })}
      </div>
      {hintMsg && !foundAll ? <div className="exam-callout is-retry" style={{ marginTop: 10 }} aria-live="polite">{hintMsg}</div> : null}
      {foundAll ? (
        <div className="exam-callout is-correct" style={{ marginTop: 10 }} aria-live="polite">
          ✓ Clue found: “hold it gently” → <strong>fragile</strong> means easily broken!
        </div>
      ) : null}
    </div>
  );
}

/* 8. V-08 Emoji-to-Word Character Matcher */
function EmotionMatcherLab({ soundEnabled = true }) {
  const pairs = [
    { id: 'e1', emoji: '🤩', word: 'thrilled (super excited)' },
    { id: 'e2', emoji: '🤫', word: 'tiptoed (walked quietly)' },
    { id: 'e3', emoji: '🤝', word: 'generous (likes to share)' },
  ];
  const [sel, setSel] = useState(null);
  const [matched, setMatched] = useState([]);
  const [msg, setMsg] = useState(null);

  const matchRight = (id) => {
    if (!sel) {
      setMsg('Tap an emoji on the left first, then tap its matching word.');
      return;
    }
    if (sel === id) {
      playSound('correct', soundEnabled);
      setMatched((p) => [...p, id]);
      setSel(null);
      setMsg(null);
    } else {
      playSound('retry', soundEnabled);
      setSel(null);
      setMsg('Not a match — check the expression and try again.');
    }
  };

  return (
    <div>
      <p className="small-label">Tap an Emoji, then tap its matching Word ({matched.length}/3):</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 10, marginTop: 10 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          {pairs.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={matched.includes(p.id)}
              className={`word-tile ${sel === p.id ? 'is-placed' : ''}`}
              style={{ fontSize: 22 }}
              onClick={() => { playSound('tap', soundEnabled); setSel(p.id); setMsg(null); }}
            >
              {matched.includes(p.id) ? '✓' : p.emoji}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {[pairs[1], pairs[2], pairs[0]].map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={matched.includes(p.id)}
              className="word-tile"
              style={matched.includes(p.id) ? { borderColor: '#059669', background: '#ecfdf5', color: '#047857' } : undefined}
              onClick={() => matchRight(p.id)}
            >
              {p.word}
            </button>
          ))}
        </div>
      </div>
      {msg && matched.length < 3 ? <div className="exam-callout is-retry" style={{ marginTop: 10 }} aria-live="polite">{msg}</div> : null}
      {matched.length === 3 ? <div className="exam-callout is-correct" style={{ marginTop: 10 }} aria-live="polite">Awesome! All 3 matched!</div> : null}
    </div>
  );
}

/* 9. V-09 Boring-to-Vivid Story Upgrader */
function VividUpgradeLab({ soundEnabled = true }) {
  const [up1, setUp1] = useState(false);
  const [up2, setUp2] = useState(false);
  const [up3, setUp3] = useState(false);

  return (
    <div>
      <p className="small-label">✨ Tap each plain dashed word to transform it into a vivid five-sense word!</p>
      <div className="tile-drop-line" style={{ marginTop: 10, fontSize: 16.5, fontWeight: 700, justifyContent: 'center' }}>
        <span>“In the</span>
        <button type="button" className={`word-tile ${up1 ? 'is-placed' : ''}`} onClick={() => { playSound('correct', soundEnabled); setUp1(true); }}>
          {up1 ? '✨ sunlit, fragrant' : 'nice'}
        </button>
        <span>garden,</span>
        <button type="button" className={`word-tile ${up2 ? 'is-placed' : ''}`} onClick={() => { playSound('correct', soundEnabled); setUp2(true); }}>
          {up2 ? '✨ chirping' : 'loud'}
        </button>
        <span>birds sang over</span>
        <button type="button" className={`word-tile ${up3 ? 'is-placed' : ''}`} onClick={() => { playSound('correct', soundEnabled); setUp3(true); }}>
          {up3 ? '✨ juicy red' : 'good'}
        </button>
        <span>berries.”</span>
      </div>
      {up1 && up2 && up3 ? (
        <div className="exam-callout is-correct" style={{ marginTop: 10 }}>🎉 Your story just came alive with five-sense words!</div>
      ) : null}
    </div>
  );
}

/* 10. V-10 Letter-Tile Spelling Puzzle */
function SpellingFixLab({ soundEnabled = true }) {
  const letters = ['S', 'E', 'P', 'A', 'R', 'A', 'T', 'E'];
  const scrambled = ['P', 'A', 'S', 'E', 'T', 'E', 'R', 'A'];
  const [picked, setPicked] = useState([]);
  const [puzzleStatus, setPuzzleStatus] = useState(null);

  const toggleLetter = (i) => {
    playSound('tap', soundEnabled);
    setPuzzleStatus(null);
    setPicked((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const checkWord = () => {
    const built = picked.map((i) => scrambled[i]).join('');
    const ok = built === letters.join('');
    playSound(ok ? 'celebrate' : 'retry', soundEnabled);
    setPuzzleStatus(ok ? 'ok' : 'retry');
  };

  return (
    <div>
      <p className="small-label">Word Puzzle: Tap the tiles in order to spell “keep apart” (remember “a rat” hides in the middle!):</p>
      <div className="tile-bank" style={{ marginTop: 8 }}>
        {scrambled.map((ch, i) => {
          const used = picked.includes(i);
          return (
            <button key={`${ch}-${i}`} type="button" className={`word-tile ${used ? 'is-used' : ''}`} disabled={used} onClick={() => toggleLetter(i)}>
              {ch}
            </button>
          );
        })}
      </div>
      <div className="tile-drop-line" style={{ marginTop: 8 }}>
        {picked.length === 0 ? (
          <span className="small-label">Tap letter tiles above…</span>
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
          Clear
        </button>
      </div>
      {puzzleStatus === 'ok' ? <div className="exam-callout is-correct" style={{ marginTop: 10 }} aria-live="polite">✓ Perfect! S-E-P-A-R-A-T-E (sep-A-RAT-e)!</div> : null}
      {puzzleStatus === 'retry' ? <div className="exam-callout is-retry" style={{ marginTop: 10 }} aria-live="polite">Not quite yet — hint: start with “sep-”, hide “a rat” in the middle, and end with “-e”.</div> : null}
    </div>
  );
}

/* 11. V-11 Idiom Pair Snapper */
function IdiomMeaningLab({ soundEnabled = true }) {
  const pairs = [
    { id: 'i1', idiom: '🍰 a piece of cake', meaning: 'super easy' },
    { id: 'i2', idiom: '👂 all ears', meaning: 'listening closely' },
    { id: 'i3', idiom: '🤒 under the weather', meaning: 'feeling slightly sick' },
  ];
  const [sel, setSel] = useState(null);
  const [matched, setMatched] = useState([]);
  const [msg, setMsg] = useState(null);

  const snap = (id) => {
    if (!sel) {
      setMsg('Tap an idiom on the left first, then tap its real meaning.');
      return;
    }
    if (sel === id) {
      playSound('correct', soundEnabled);
      setMatched((p) => [...p, id]);
      setSel(null);
      setMsg(null);
    } else {
      playSound('retry', soundEnabled);
      setSel(null);
      setMsg('Not a match — think about the hidden meaning of the phrase and try again.');
    }
  };

  return (
    <div>
      <p className="small-label">Tap an Idiom, then snap it to its real meaning ({matched.length}/3):</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          {pairs.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={matched.includes(p.id)}
              className={`word-tile ${sel === p.id ? 'is-placed' : ''}`}
              onClick={() => { playSound('tap', soundEnabled); setSel(p.id); setMsg(null); }}
            >
              {matched.includes(p.id) ? `✓ ${p.idiom}` : p.idiom}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {[pairs[2], pairs[0], pairs[1]].map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={matched.includes(p.id)}
              className="word-tile"
              style={matched.includes(p.id) ? { borderColor: '#059669', background: '#ecfdf5', color: '#047857' } : undefined}
              onClick={() => snap(p.id)}
            >
              {p.meaning}
            </button>
          ))}
        </div>
      </div>
      {msg && matched.length < 3 ? <div className="exam-callout is-retry" style={{ marginTop: 10 }} aria-live="polite">{msg}</div> : null}
      {matched.length === 3 ? <div className="exam-callout is-correct" style={{ marginTop: 10 }} aria-live="polite">Super! You decoded every idiom!</div> : null}
    </div>
  );
}

/* 12. V-12 Town Place Sorter */
function SituationWordsLab({ soundEnabled = true }) {
  const items = [
    { word: 'receipt', place: 'market' },
    { word: 'borrow', place: 'library' },
    { word: 'thermometer', place: 'clinic' },
  ];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState(null);
  const cur = items[idx];

  const drop = (place) => {
    if (!cur) return;
    if (cur.place === place) {
      playSound('correct', soundEnabled);
      setMsg({ ok: true, text: `✓ "${cur.word}" belongs at the ${place}!` });
      setIdx((i) => i + 1);
    } else {
      playSound('retry', soundEnabled);
      setMsg({ ok: false, text: `↻ Think: where do you use "${cur.word}"?` });
    }
  };

  return (
    <div>
      <p className="small-label">Send each everyday word to the right town place ({Math.min(idx, 3)}/3):</p>
      {cur ? (
        <div style={{ textAlign: 'center', marginTop: 10 }}>
          <div className="anim-card is-blue anim-pop" style={{ display: 'inline-block', fontSize: 18 }}>
            📦 {cur.word}
          </div>
          <div className="lab-pill-row" style={{ justifyContent: 'center', marginTop: 12 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => drop('library')}>📚 Library</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => drop('market')}>🛒 Market</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => drop('clinic')}>🩺 Clinic</button>
          </div>
        </div>
      ) : (
        <div className="exam-callout is-correct" style={{ marginTop: 10 }}>🎉 Every everyday word delivered to the right place!</div>
      )}
      {msg && cur ? <div className={`exam-callout ${msg.ok ? 'is-correct' : 'is-retry'}`} style={{ marginTop: 8 }}>{msg.text}</div> : null}
    </div>
  );
}

export function VocabLab({ type, soundEnabled = true }) {
  switch (type) {
    case 'synonym-antonym':
      return <SynonymAntonymLab soundEnabled={soundEnabled} />;
    case 'homophone-pick':
      return <HomophonePickLab soundEnabled={soundEnabled} />;
    case 'compound-builder':
      return <CompoundBuilderLab soundEnabled={soundEnabled} />;
    case 'affix-maker':
      return <AffixMakerLab soundEnabled={soundEnabled} />;
    case 'root-tree':
      return <RootTreeLab soundEnabled={soundEnabled} />;
    case 'contraction-flip':
      return <ContractionFlipLab soundEnabled={soundEnabled} />;
    case 'context-detective':
      return <ContextDetectiveLab soundEnabled={soundEnabled} />;
    case 'emotion-matcher':
      return <EmotionMatcherLab soundEnabled={soundEnabled} />;
    case 'vivid-upgrade':
      return <VividUpgradeLab soundEnabled={soundEnabled} />;
    case 'spelling-fix':
      return <SpellingFixLab soundEnabled={soundEnabled} />;
    case 'idiom-meaning':
      return <IdiomMeaningLab soundEnabled={soundEnabled} />;
    case 'situation-words':
      return <SituationWordsLab soundEnabled={soundEnabled} />;
    default:
      return null;
  }
}
