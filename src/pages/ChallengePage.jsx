import { useEffect, useState } from 'react';
import { CHALLENGE_ROUNDS } from '../data/challengeData';
import { MasteryBadge } from '../components/MasteryBadge';
import { AudioControl } from '../components/ui/AudioControl';
import { Icon } from '../components/Icons';
import { checkOrderedTokens } from '../utils/quizLogic';
import { playAudioById, playSound, speakText, stopNarration } from '../utils/sound';

const SCRAMBLE_WORDS = [
  { word: 'WEDNESDAY', clue: 'Mid-week day — chunk out all 3 syllables: Wed · nes · day!', letters: ['D', 'W', 'S', 'E', 'Y', 'N', 'A', 'E', 'D'] },
  { word: 'TOMORROW', clue: 'Day after today — 1 collar m, 2 sleeve r letters (tom-or-row)!', letters: ['R', 'T', 'O', 'M', 'W', 'O', 'R', 'O'] },
  { word: 'NECESSARY', clue: 'One collar (c) and two sleeves (ss)!', letters: ['C', 'N', 'S', 'E', 'A', 'S', 'E', 'Y', 'R'] },
  { word: 'CUPBOARD', clue: 'Join cup + board cleanly and keep quiet p and b!', letters: ['B', 'C', 'P', 'A', 'U', 'D', 'O', 'R'] },
  { word: 'GENEROUS', clue: 'Happy to share willingly with others.', letters: ['E', 'G', 'N', 'O', 'R', 'U', 'E', 'S'] },
  { word: 'RECEIPT', clue: 'Paper proof of payment — hides a silent p and e before i after c!', letters: ['I', 'R', 'T', 'E', 'P', 'C', 'E'] },
];

const MATCH_ROUNDS = [
  {
    title: 'Round 1 · Meaning & Contractions',
    pairs: [
      { id: 'm1', left: 'cautious', right: 'careful', kind: 'Synonym (=)' },
      { id: 'm2', left: 'generous', right: 'selfish', kind: 'Antonym (↔)' },
      { id: 'm3', left: 'will not', right: "won't", kind: 'Contraction' },
      { id: 'm4', left: 'piece of cake', right: 'very easy', kind: 'Idiom' },
    ],
    rightOrder: [2, 0, 3, 1],
  },
  {
    title: 'Round 2 · Structure & Everyday Words',
    pairs: [
      { id: 'm5', left: 'borrow ← from', right: 'take to return later', kind: 'Everyday V-12' },
      { id: 'm6', left: 'happiness', right: 'root: happy', kind: 'Word Family' },
      { id: 'm7', left: 'their bags', right: 'belongs to them', kind: 'Homophone' },
      { id: 'm8', left: 'sun + flower', right: 'sunflower', kind: 'Compound' },
    ],
    rightOrder: [1, 3, 0, 2],
  },
];

function SpellingScrambleGame({ soundEnabled, doneBefore = false, onComplete }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState([]);
  const [state, setState] = useState(null);
  const [finished, setFinished] = useState(false);
  const item = SCRAMBLE_WORDS[idx];

  const toggle = (i) => {
    setState(null);
    playSound('tap', soundEnabled);
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  };

  const check = () => {
    const built = picked.map((i) => item.letters[i]).join('');
    if (built === item.word) {
      playSound('correct', soundEnabled);
      setState('ok');
      speakText(item.word.toLowerCase(), soundEnabled, `scramble-${item.word}`);
    } else {
      playSound('retry', soundEnabled);
      setState('retry');
    }
  };

  const nextWord = () => {
    stopNarration();
    if (idx + 1 >= SCRAMBLE_WORDS.length) {
      setFinished(true);
      playSound('celebrate', soundEnabled);
      onComplete?.();
    } else {
      setIdx((v) => v + 1);
      setPicked([]);
      setState(null);
    }
  };

  if (finished) {
    return (
      <div className="exam-sheet" style={{ padding: 24, textAlign: 'center' }}>
        <div className="completion-wrap">
          <MasteryBadge size={104} label="6 / 6" />
          <span className="eyebrow is-teal">Spelling Scramble Complete</span>
          <h2 className="ds-card-title" style={{ fontSize: 22 }}>You unscrambled all {SCRAMBLE_WORDS.length} tricky spellings!</h2>
          <p className="ds-card-desc">Every tile placement was checked with zero timer stress.</p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setIdx(0);
              setPicked([]);
              setState(null);
              setFinished(false);
            }}
          >
            <Icon name="retry" size={15} />
            <span>Play Scramble Again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="exam-sheet">
      <div className="exam-sheet-head">
        <div className="exam-sheet-meta">
          <span className="exam-tag">Word {idx + 1} / {SCRAMBLE_WORDS.length}</span>
          <span className="exam-tag is-slate">{doneBefore ? 'Completed Earlier' : 'P3 Spelling Puzzle'}</span>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={!soundEnabled}
          onClick={() => speakText(item.word.toLowerCase(), soundEnabled, `scramble-${item.word}`)}
        >
          <Icon name="sound-on" size={15} />
          <span>Hear Word</span>
        </button>
      </div>
      <div className="exam-sheet-body">
        <h2 className="ds-card-title" style={{ marginTop: 0 }}>Unscramble the letter tiles!</h2>
        <p className="small-label" style={{ marginTop: 4 }}>Clue: {item.clue}</p>

        <div className="tile-bank" style={{ marginTop: 14 }}>
          {item.letters.map((ch, i) => {
            const used = picked.includes(i);
            return (
              <button key={`${item.word}-${ch}-${i}`} type="button" className={`word-tile ${used ? 'is-used' : ''}`} disabled={used} onClick={() => toggle(i)}>
                {ch}
              </button>
            );
          })}
        </div>

        <div className="tile-drop-line" style={{ marginTop: 12 }} aria-live="polite">
          {picked.length === 0 ? (
            <span className="small-label">Tap letter tiles above to spell the {item.word.length}-letter word…</span>
          ) : (
            picked.map((i) => (
              <button key={`sp-${i}`} type="button" className="word-tile is-placed" onClick={() => toggle(i)} aria-label={`Remove ${item.letters[i]}`}>
                {item.letters[i]}
              </button>
            ))
          )}
        </div>

        <div className="lab-pill-row" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn-primary btn-sm" disabled={picked.length !== item.word.length} onClick={check}>
            Check Word
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { setPicked([]); setState(null); }}>
            Clear
          </button>
          {state === 'ok' ? (
            <button type="button" className="btn btn-teal btn-sm" onClick={nextWord}>
              {idx + 1 >= SCRAMBLE_WORDS.length ? 'Finish Scramble ✓' : 'Next Word →'}
            </button>
          ) : null}
        </div>

        {state === 'ok' ? <div className="exam-callout is-correct" style={{ marginTop: 12 }}>✓ Spot on! {item.word} is spelled cleanly!</div> : null}
        {state === 'retry' ? <div className="exam-callout is-retry" style={{ marginTop: 12 }}>↻ Not quite — check the clue ({item.clue}) and try rearranging the tiles!</div> : null}
      </div>
    </div>
  );
}

function MatchPairsGame({ soundEnabled, doneBefore = false, onComplete }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selLeft, setSelLeft] = useState(null);
  const [matched, setMatched] = useState([]);
  const [msg, setMsg] = useState(null);
  const [finished, setFinished] = useState(false);

  const curRound = MATCH_ROUNDS[roundIdx];
  const rightItems = curRound.rightOrder.map((i) => curRound.pairs[i]);

  const handleRight = (item) => {
    if (!selLeft) {
      setMsg({ ok: false, text: 'Tap a yellow/blue card on the left side first, then snap its partner on the right!' });
      return;
    }
    if (selLeft.id === item.id) {
      playSound('correct', soundEnabled);
      const nextMatched = matched.includes(item.id) ? matched : [...matched, item.id];
      setMatched(nextMatched);
      setMsg({ ok: true, text: `✓ Matched (${item.kind}): ${item.left} ↔ ${item.right}` });
      setSelLeft(null);
      if (nextMatched.length === curRound.pairs.length && roundIdx === MATCH_ROUNDS.length - 1) {
        onComplete?.();
      }
    } else {
      playSound('retry', soundEnabled);
      setMsg({ ok: false, text: `↻ "${selLeft.left}" (${selLeft.kind}) does not match "${item.right}" — try another pair!` });
      setSelLeft(null);
    }
  };

  const advanceRound = () => {
    if (roundIdx + 1 < MATCH_ROUNDS.length) {
      setRoundIdx((r) => r + 1);
      setMatched([]);
      setMsg(null);
      setSelLeft(null);
    } else {
      setFinished(true);
      playSound('celebrate', soundEnabled);
      onComplete?.();
    }
  };

  if (finished) {
    return (
      <div className="exam-sheet" style={{ padding: 24, textAlign: 'center' }}>
        <div className="completion-wrap">
          <MasteryBadge size={104} label="8 / 8" />
          <span className="eyebrow is-teal">Match Pairs Complete</span>
          <h2 className="ds-card-title" style={{ fontSize: 22 }}>All {MATCH_ROUNDS.length} Match Rounds Solved!</h2>
          <p className="ds-card-desc">You matched synonyms, antonyms, contractions, idioms, compounds, and everyday vocabulary.</p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setRoundIdx(0);
              setMatched([]);
              setMsg(null);
              setSelLeft(null);
              setFinished(false);
            }}
          >
            <Icon name="retry" size={15} />
            <span>Play Match Pairs Again</span>
          </button>
        </div>
      </div>
    );
  }

  const roundDone = matched.length === curRound.pairs.length;

  return (
    <div className="exam-sheet">
      <div className="exam-sheet-head">
        <div className="exam-sheet-meta">
          <span className="exam-tag">{curRound.title}</span>
          <span className="exam-tag is-slate">Matched: {matched.length} / {curRound.pairs.length}</span>
          {doneBefore ? <span className="exam-tag is-teal">Completed Earlier</span> : null}
        </div>
        {roundDone ? (
          <button type="button" className="btn btn-teal btn-sm" onClick={advanceRound}>
            {roundIdx + 1 < MATCH_ROUNDS.length ? 'Next Round →' : 'Finish Match Pairs ✓'}
          </button>
        ) : null}
      </div>

      <div className="exam-sheet-body">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
          <div style={{ display: 'grid', gap: 8 }}>
            {curRound.pairs.map((p) => {
              const done = matched.includes(p.id);
              const active = selLeft?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={done}
                  className={`word-tile ${active ? 'is-placed' : ''}`}
                  style={done ? { borderColor: '#16a34a', background: '#f0fdf4', color: '#15803d' } : undefined}
                  onClick={() => {
                    playSound('tap', soundEnabled);
                    setSelLeft(p);
                    setMsg(null);
                  }}
                >
                  {done ? `✓ ${p.left}` : `${p.left} · ${p.kind}`}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {rightItems.map((p) => {
              const done = matched.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={done}
                  className="word-tile"
                  style={done ? { borderColor: '#16a34a', background: '#f0fdf4', color: '#15803d' } : undefined}
                  onClick={() => handleRight(p)}
                >
                  {done ? `✓ ${p.right}` : p.right}
                </button>
              );
            })}
          </div>
        </div>

        {msg ? <div className={`exam-callout ${msg.ok ? 'is-correct' : 'is-retry'}`} style={{ marginTop: 12 }} aria-live="polite">{msg.text}</div> : null}
      </div>
    </div>
  );
}

export function ChallengePage({ soundEnabled, challengeProgress = {}, onChallengeComplete, onOpenQuiz }) {
  const [mode, setMode] = useState('builder');
  const [roundIdx, setRoundIdx] = useState(0);
  const [picked, setPicked] = useState([]);
  const [status, setStatus] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const round = CHALLENGE_ROUNDS[roundIdx];
  const progressPct = Math.round(((roundIdx + 1) / CHALLENGE_ROUNDS.length) * 100);

  useEffect(() => {
    if (mode === 'builder' && !finished && soundEnabled && round) {
      playAudioById(`${round.id}-q`, round.clue, true);
    }
    return () => stopNarration();
  }, [mode, roundIdx, finished, soundEnabled]);

  const toggleTile = (idx) => {
    setStatus(null);
    playSound('tap', soundEnabled);
    setPicked((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  const handleCheck = () => {
    const words = picked.map((i) => round.pool[i]);
    if (checkOrderedTokens(words, round.expected)) {
      playSound('correct', soundEnabled);
      setStatus('ok');
      setDoneCount((c) => Math.max(c, roundIdx + 1));
      playAudioById(`${round.id}-a`, round.expected.join(' '), soundEnabled);
    } else {
      playSound('retry', soundEnabled);
      setStatus('retry');
      playAudioById('feedback-try-again', 'Check the hint and try another answer.', soundEnabled);
    }
  };

  const handleNext = () => {
    stopNarration();
    playSound('tap', soundEnabled);
    if (roundIdx < CHALLENGE_ROUNDS.length - 1) {
      setRoundIdx((i) => i + 1);
      setPicked([]);
      setStatus(null);
      setShowHint(false);
    } else {
      playSound('celebrate', soundEnabled);
      playAudioById('challenge-completed', 'Challenge complete! You built every sentence cleanly.', soundEnabled);
      onChallengeComplete?.('builder');
      setFinished(true);
    }
  };

  const restart = () => {
    setRoundIdx(0);
    setPicked([]);
    setStatus(null);
    setShowHint(false);
    setDoneCount(0);
    setFinished(false);
  };

  if (finished && mode === 'builder') {
    return (
      <section className="panel-card" aria-label="Challenge complete">
        <div className="completion-wrap">
          <MasteryBadge size={116} label="6 / 6" />
          <span className="eyebrow is-teal">Sentence Builder Complete</span>
          <h1 className="screen-title">Sentence Builder Complete!</h1>
          <p style={{ maxWidth: 520, color: 'var(--text-body)' }}>
            You built all {CHALLENGE_ROUNDS.length} vocabulary &amp; spelling sentences cleanly at your own pace. Now try Spelling Scramble, Match Pairs, or take the Module B Assessment!
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <button type="button" className="btn btn-outline" onClick={restart}>
              <Icon name="retry" size={16} />
              <span>Play Again</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenQuiz}>
              <span>Take Assessment →</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Word Games" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="v2-page-hero is-coral">
        <div style={{ flex: '1 1 360px' }}>
          <span className="ds-badge">No Timer · Calm Practice</span>
          <h1>Word Games Arcade</h1>
          <p>Build sentences, unscramble tricky spellings, and snap vocabulary pairs together at your own relaxed pace.</p>
        </div>
        {mode === 'builder' ? (
          <span className="ds-badge" style={{ fontSize: 14, padding: '8px 14px' }}>
            Round {roundIdx + 1} / {CHALLENGE_ROUNDS.length}
          </span>
        ) : null}
      </div>

      <div className="lab-pill-row" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={`btn btn-sm ${mode === 'builder' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { stopNarration(); setMode('builder'); }}
        >
          <Icon name="book" size={15} />
          <span>Sentence Builder {challengeProgress.builderDone ? '✓' : ''}</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${mode === 'scramble' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { stopNarration(); setMode('scramble'); }}
        >
          <Icon name="spark" size={15} />
          <span>Spelling Scramble {challengeProgress.scrambleDone ? '✓' : ''}</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${mode === 'match' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { stopNarration(); setMode('match'); }}
        >
          <Icon name="link" size={15} />
          <span>Match Pairs {challengeProgress.matchDone ? '✓' : ''}</span>
        </button>
      </div>

      {mode === 'scramble' ? (
        <SpellingScrambleGame
          soundEnabled={soundEnabled}
          doneBefore={Boolean(challengeProgress.scrambleDone)}
          onComplete={() => onChallengeComplete?.('scramble')}
        />
      ) : null}

      {mode === 'match' ? (
        <MatchPairsGame
          soundEnabled={soundEnabled}
          doneBefore={Boolean(challengeProgress.matchDone)}
          onComplete={() => onChallengeComplete?.('match')}
        />
      ) : null}

      {mode === 'builder' ? (
        <div className="exam-sheet">
          <div className="exam-sheet-head">
            <div className="exam-sheet-meta">
              <span className="exam-tag">{round.tag}</span>
              <span className="exam-tag is-slate">Built: {doneCount}/{CHALLENGE_ROUNDS.length}</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <AudioControl audioId={`${round.id}-q`} text={round.clue} soundEnabled={soundEnabled} label="Listen" stopLabel="Stop" />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  const next = !showHint;
                  setShowHint(next);
                  if (next) playAudioById(`${round.id}-h`, round.hint, soundEnabled);
                  else stopNarration();
                }}
              >
                <Icon name="hint" size={15} />
                <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
              </button>
            </div>
          </div>

          <div className="exam-progress-bar">
            <div className="exam-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="exam-sheet-body">
            <div className="exam-stem">{round.clue}</div>

            <p className="small-label">Tap the word tiles in order (tap a placed tile to send it back):</p>
            <div className="tile-bank">
              {round.pool.map((w, i) => {
                const used = picked.includes(i);
                return (
                  <button key={`${round.id}-${i}`} type="button" className={`word-tile ${used ? 'is-used' : ''}`} disabled={used} onClick={() => toggleTile(i)}>
                    {w}
                  </button>
                );
              })}
            </div>

            <div className="tile-drop-line" aria-live="polite">
              {picked.length === 0 ? (
                <span className="small-label">Your sentence will appear here…</span>
              ) : (
                picked.map((idx) => (
                  <button key={`pl-${idx}`} type="button" className="word-tile is-placed" onClick={() => toggleTile(idx)} aria-label={`Remove ${round.pool[idx]}`}>
                    {round.pool[idx]}
                  </button>
                ))
              )}
            </div>

            {showHint ? (
              <div className="exam-callout is-hint" role="note">
                <Icon name="hint" size={20} />
                <div style={{ flex: 1 }}>
                  <div className="exam-callout-title">Hint</div>
                  <div>{round.hint}</div>
                </div>
                <AudioControl audioId={`${round.id}-h`} text={round.hint} soundEnabled={soundEnabled} compact label="Listen to hint" />
              </div>
            ) : null}

            {status === 'ok' ? (
              <div className="exam-callout is-correct" aria-live="polite">
                <Icon name="check" size={20} />
                <div style={{ flex: 1 }}>
                  <div className="exam-callout-title">Spot On!</div>
                  <div>{round.explanation}</div>
                </div>
                <AudioControl audioId={`${round.id}-e`} text={round.explanation} soundEnabled={soundEnabled} compact label="Listen to explanation" />
              </div>
            ) : null}

            {status === 'retry' ? (
              <div className="exam-callout is-retry" aria-live="polite">
                <Icon name="retry" size={20} />
                <div>
                  <div className="exam-callout-title">Almost There!</div>
                  <div>Check your word order carefully (subject, verb, then clues), or peek at the hint!</div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="exam-sheet-foot">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setPicked([]); setStatus(null); }}>
              <Icon name="retry" size={15} />
              <span>Clear Tiles</span>
            </button>

            {status === 'ok' ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleNext}>
                <span>{roundIdx < CHALLENGE_ROUNDS.length - 1 ? 'Next Round' : 'Finish Challenge'}</span>
                <Icon name="next" size={16} />
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" disabled={picked.length !== round.expected.length} onClick={handleCheck}>
                <Icon name="check" size={16} />
                <span>Check Sentence</span>
              </button>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
