import { useEffect, useState } from 'react';
import { CHALLENGE_ROUNDS } from '../data/challengeData';
import { MasteryBadge } from '../components/MasteryBadge';
import { AudioButton } from '../components/AudioButton';
import { Icon } from '../components/Icons';
import { checkOrderedTokens } from '../utils/quizLogic';
import { playAudioById, playSound, stopNarration } from '../utils/sound';

const SCRAMBLE_WORDS = [
  { word: 'SEPARATE', clue: 'Keep apart — remember "a rat" inside!', letters: ['A', 'S', 'E', 'T', 'P', 'R', 'A', 'E'] },
  { word: 'NECESSARY', clue: 'One collar (c) and two sleeves (ss)!', letters: ['C', 'N', 'S', 'E', 'A', 'S', 'E', 'Y', 'R'] },
  { word: 'GENEROUS', clue: 'Happy to share with others.', letters: ['E', 'G', 'N', 'O', 'R', 'U', 'E', 'S'] },
  { word: 'CAUTIOUS', clue: 'Careful to avoid danger.', letters: ['U', 'C', 'A', 'O', 'T', 'I', 'S', 'U'] },
];

const MATCH_PAIRS = [
  { id: 'm1', left: 'cautious', right: 'careful', kind: 'Synonym (=)' },
  { id: 'm2', left: 'generous', right: 'selfish', kind: 'Antonym (↔)' },
  { id: 'm3', left: 'will not', right: "won't", kind: 'Contraction' },
  { id: 'm4', left: 'piece of cake', right: 'very easy', kind: 'Idiom' },
];

function SpellingScrambleGame({ soundEnabled }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState([]);
  const [state, setState] = useState(null);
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
    } else {
      playSound('retry', soundEnabled);
      setState('retry');
    }
  };

  return (
    <div className="exam-sheet">
      <div className="exam-sheet-head">
        <div className="exam-sheet-meta">
          <span className="exam-tag">Word {idx + 1} / {SCRAMBLE_WORDS.length}</span>
          <span className="exam-tag is-slate">P3 Spelling Puzzle</span>
        </div>
      </div>
      <h2 className="exam-question-text" style={{ marginTop: 12 }}>Unscramble the letter tiles!</h2>
      <p className="small-label" style={{ marginTop: 4 }}>Clue: {item.clue}</p>

      <div className="tile-bank" style={{ marginTop: 14 }}>
        {item.letters.map((ch, i) => {
          const used = picked.includes(i);
          return (
            <button key={`${ch}-${i}`} type="button" className={`word-tile ${used ? 'is-used' : ''}`} disabled={used} onClick={() => toggle(i)}>
              {ch}
            </button>
          );
        })}
      </div>

      <div className="tile-drop-line" style={{ marginTop: 12 }}>
        {picked.length === 0 ? (
          <span className="small-label">Tap letter tiles above to spell the {item.word.length}-letter word…</span>
        ) : (
          picked.map((i) => (
            <button key={`sp-${i}`} type="button" className="word-tile is-placed" onClick={() => toggle(i)}>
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
          <button
            type="button"
            className="btn btn-teal btn-sm"
            onClick={() => {
              setIdx((v) => (v + 1) % SCRAMBLE_WORDS.length);
              setPicked([]);
              setState(null);
            }}
          >
            Next Word →
          </button>
        ) : null}
      </div>

      {state === 'ok' ? <div className="exam-callout is-correct" style={{ marginTop: 12 }}>✓ Spot on! {item.word} is spelled cleanly!</div> : null}
      {state === 'retry' ? <div className="exam-callout is-retry" style={{ marginTop: 12 }}>↻ Not quite — check the clue and try again!</div> : null}
    </div>
  );
}

function MatchPairsGame({ soundEnabled }) {
  const [selLeft, setSelLeft] = useState(null);
  const [matched, setMatched] = useState([]);
  const [msg, setMsg] = useState(null);
  const rightOrder = [MATCH_PAIRS[2], MATCH_PAIRS[0], MATCH_PAIRS[3], MATCH_PAIRS[1]];

  const handleRight = (item) => {
    if (!selLeft) return;
    if (selLeft.id === item.id) {
      playSound('correct', soundEnabled);
      setMatched((p) => (p.includes(item.id) ? p : [...p, item.id]));
      setMsg({ ok: true, text: `✓ Matched (${item.kind}): ${item.left} ↔ ${item.right}` });
      setSelLeft(null);
    } else {
      playSound('retry', soundEnabled);
      setMsg({ ok: false, text: '↻ Not a match — try another pair!' });
      setSelLeft(null);
    }
  };

  return (
    <div className="exam-sheet">
      <div className="exam-sheet-head">
        <div className="exam-sheet-meta">
          <span className="exam-tag">Matched: {matched.length} / {MATCH_PAIRS.length}</span>
          <span className="exam-tag is-slate">Tap Left + Right to Snap</span>
        </div>
        {matched.length === MATCH_PAIRS.length ? (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMatched([]); setMsg(null); setSelLeft(null); }}>
            Play Again
          </button>
        ) : null}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, marginTop: 14 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          {MATCH_PAIRS.map((p) => {
            const done = matched.includes(p.id);
            const active = selLeft?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                className={`word-tile ${active ? 'is-placed' : ''}`}
                style={done ? { borderColor: '#059669', background: '#ecfdf5', color: '#047857' } : undefined}
                onClick={() => { playSound('tap', soundEnabled); setSelLeft(p); setMsg(null); }}
              >
                {done ? `✓ ${p.left}` : `${p.left} (${p.kind})`}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {rightOrder.map((p) => {
            const done = matched.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                className="word-tile"
                style={done ? { borderColor: '#059669', background: '#ecfdf5', color: '#047857' } : undefined}
                onClick={() => handleRight(p)}
              >
                {done ? `✓ ${p.right}` : p.right}
              </button>
            );
          })}
        </div>
      </div>

      {msg ? <div className={`exam-callout ${msg.ok ? 'is-correct' : 'is-retry'}`} style={{ marginTop: 12 }}>{msg.text}</div> : null}
    </div>
  );
}

export function ChallengePage({ soundEnabled, onOpenQuiz }) {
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

  if (finished) {
    return (
      <section className="panel-card" aria-label="Challenge complete">
        <div className="completion-wrap">
          <MasteryBadge size={116} />
          <span className="eyebrow is-teal">Challenge Complete</span>
          <h1 className="screen-title">Sentence Builder Star!</h1>
          <p style={{ maxWidth: 520, color: 'var(--text-body)' }}>
            You built all {CHALLENGE_ROUNDS.length} vocabulary &amp; spelling sentences cleanly at your own pace. Now you are ready for the Module B Exam!
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <button type="button" className="btn btn-outline" onClick={restart}>
              <Icon name="retry" size={16} />
              <span>Play Again</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenQuiz}>
              <span>Take Exam →</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Word Arcade Challenge">
      <div className="page-toolbar" style={{ marginBottom: 14 }}>
        <div className="page-title-row">
          <h1>Word Arcade Challenge</h1>
          {mode === 'builder' ? <span className="count-pill">Round {roundIdx + 1} / {CHALLENGE_ROUNDS.length}</span> : null}
        </div>
        <span className="exam-tag is-teal">No Timer · Calm Play</span>
      </div>

      <div className="lab-pill-row" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={`btn btn-sm ${mode === 'builder' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { stopNarration(); setMode('builder'); }}
        >
          🧩 Sentence Builder
        </button>
        <button
          type="button"
          className={`btn btn-sm ${mode === 'scramble' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { stopNarration(); setMode('scramble'); }}
        >
          🔤 Spelling Scramble
        </button>
        <button
          type="button"
          className={`btn btn-sm ${mode === 'match' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { stopNarration(); setMode('match'); }}
        >
          ⚡ Match Pairs
        </button>
      </div>

      {mode === 'scramble' ? <SpellingScrambleGame soundEnabled={soundEnabled} /> : null}
      {mode === 'match' ? <MatchPairsGame soundEnabled={soundEnabled} /> : null}
      {mode === 'builder' ? (

      <div className="exam-sheet">
        <div className="exam-sheet-head">
          <div className="exam-sheet-meta">
            <span className="exam-tag">{round.tag}</span>
            <span className="exam-tag is-slate">Built: {doneCount}/{CHALLENGE_ROUNDS.length}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <AudioButton audioId={`${round.id}-q`} text={round.clue} soundEnabled={soundEnabled} label="Listen" stopLabel="Stop" />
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
              <AudioButton audioId={`${round.id}-h`} text={round.hint} soundEnabled={soundEnabled} compact label="Listen to hint" />
            </div>
          ) : null}

          {status === 'ok' ? (
            <div className="exam-callout is-correct" aria-live="polite">
              <Icon name="check" size={20} />
              <div style={{ flex: 1 }}>
                <div className="exam-callout-title">Spot On!</div>
                <div>{round.explanation}</div>
              </div>
              <AudioButton audioId={`${round.id}-e`} text={round.explanation} soundEnabled={soundEnabled} compact label="Listen to explanation" />
            </div>
          ) : null}

          {status === 'retry' ? (
            <div className="exam-callout is-retry" aria-live="polite">
              <Icon name="retry" size={20} />
              <div>
                <div className="exam-callout-title">Almost There!</div>
                <div>Check the capital letter and punctuation mark, or peek at the hint.</div>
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
