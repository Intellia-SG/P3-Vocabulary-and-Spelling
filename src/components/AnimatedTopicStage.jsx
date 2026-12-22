import { useState } from 'react';
import { playSound } from '../utils/sound';

export function AnimatedTopicStage({ topicId, soundEnabled }) {
  const [step, setStep] = useState(0);
  const tap = (next) => {
    playSound('tap', soundEnabled);
    setStep(next);
  };

  switch (topicId) {
    case 'synonyms-antonyms': {
      const mode = step % 2 === 0 ? 'same' : 'opp';
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>⚖️ Tap to switch: Same vs Opposite</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>
              {mode === 'same' ? 'Show Opposite (↔)' : 'Show Same (=)'}
            </button>
          </div>
          {mode === 'same' ? (
            <div className="anim-twin-row">
              <div className="anim-card is-blue">🐘 enormous</div>
              <div className="anim-symbol">=</div>
              <div className="anim-card is-green">🐘 huge</div>
            </div>
          ) : (
            <div className="anim-seesaw-wrap">
              <div className="anim-seesaw">
                <div className="anim-card is-amber">🐘 giant</div>
                <div className="anim-symbol">↔</div>
                <div className="anim-card is-rose">🐭 tiny</div>
              </div>
            </div>
          )}
        </div>
      );
    }

    case 'homophones-confused': {
      const idx = step % 2;
      const pairs = [
        { sound: '/siː/', a: '👀 see (eyes)', b: '🌊 sea (ocean)' },
        { sound: '/hɪə/', a: '👂 hear (with ear)', b: '📍 here (this place)' },
      ];
      const cur = pairs[idx];
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🔊 Same Sound: <strong>{cur.sound}</strong></span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>Next Sound Pair →</button>
          </div>
          <div className="anim-twin-row">
            <div className="anim-card is-blue">{cur.a}</div>
            <div className="anim-symbol">≠</div>
            <div className="anim-card is-teal">{cur.b}</div>
          </div>
        </div>
      );
    }

    case 'compound-words': {
      const snapped = step % 2 === 1;
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🧲 Snap two words together!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>
              {snapped ? 'Split Apart' : 'Snap Together! ✨'}
            </button>
          </div>
          <div className={`anim-snap-row ${snapped ? 'is-snapped' : ''}`}>
            <div className="anim-card is-amber">☀️ sun</div>
            <div className="anim-symbol">{snapped ? '✨' : '+'}</div>
            <div className="anim-card is-rose">🌸 flower</div>
            {snapped ? <div className="anim-card is-green anim-pop">= 🌻 sunflower!</div> : null}
          </div>
        </div>
      );
    }

    case 'prefixes-suffixes': {
      const idx = step % 3;
      const states = [
        { pre: '', root: 'possible', suf: '', meaning: 'Can happen!' },
        { pre: 'im-', root: 'possible', suf: '', meaning: 'NOT possible! (Prefix in front)' },
        { pre: '', root: 'fear', suf: '-less', meaning: 'WITHOUT fear! (Suffix at back)' },
      ];
      const s = states[idx];
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🚂 Word Train: {s.meaning}</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>Change Carriages →</button>
          </div>
          <div className="anim-twin-row">
            {s.pre ? <div className="anim-card is-rose anim-pop">{s.pre}</div> : null}
            <div className="anim-card is-blue">{s.root}</div>
            {s.suf ? <div className="anim-card is-amber anim-pop">{s.suf}</div> : null}
          </div>
        </div>
      );
    }

    case 'word-families-roots': {
      const grown = step % 2 === 1;
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🌳 Tap the trunk to grow the Word Family!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>
              {grown ? 'Reset Tree' : 'Grow Leaves! 🌿'}
            </button>
          </div>
          <div style={{ textAlign: 'center' }}>
            {grown ? (
              <div className="anim-twin-row" style={{ marginBottom: 10 }}>
                <span className="anim-card is-green anim-pop">kinder</span>
                <span className="anim-card is-green anim-pop">kindly</span>
                <span className="anim-card is-green anim-pop">kindness</span>
                <span className="anim-card is-rose anim-pop">unkind</span>
              </div>
            ) : null}
            <div className="anim-card is-amber" style={{ display: 'inline-block' }}>🪵 Root: kind</div>
          </div>
        </div>
      );
    }

    case 'contractions-expanded': {
      const shrunk = step % 2 === 1;
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>⚡ Pop the letter &amp; drop the apostrophe!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>
              {shrunk ? 'Expand' : "Shrink It! (')"}
            </button>
          </div>
          <div className="anim-twin-row">
            {!shrunk ? (
              <>
                <div className="anim-card is-blue">do</div>
                <div className="anim-symbol">+</div>
                <div className="anim-card is-blue">n <span style={{ textDecoration: 'line-through', color: '#e11d48' }}>o</span> t</div>
              </>
            ) : (
              <div className="anim-card is-green anim-pop" style={{ fontSize: 22 }}>
                don<span style={{ color: '#d97706', fontSize: 26 }}>’</span>t ✨
              </div>
            )}
          </div>
        </div>
      );
    }

    case 'contextual-vocabulary': {
      const found = step % 2 === 1;
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🔍 Context Detective Spotlight</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>
              {found ? 'Hide Clue' : 'Shine Magnifier! 🔦'}
            </button>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: 16, fontWeight: 700, textAlign: 'center', color: '#0f172a' }}>
            “The glass vase is <span className="anim-highlight-blue">fragile</span>, so{' '}
            <span className={found ? 'anim-highlight-amber' : ''}>hold it gently</span>.”
          </p>
          {found ? <div className="anim-card is-green anim-pop" style={{ marginTop: 10, textAlign: 'center' }}>💡 Clue: hold it gently → easily broken!</div> : null}
        </div>
      );
    }

    case 'emotions-actions-personalities': {
      const cards = [
        { emoji: '🤩', tag: 'Emotion', word: 'thrilled', desc: 'very happy & excited' },
        { emoji: '🤫', tag: 'Action', word: 'tiptoed', desc: 'walked super quietly' },
        { emoji: '🤝', tag: 'Trait', word: 'generous', desc: 'happy to share' },
      ];
      const cur = cards[step % cards.length];
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🎭 Tap to meet each word!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>Next Card →</button>
          </div>
          <div className="anim-twin-row">
            <div className="anim-card is-blue anim-pop" style={{ fontSize: 18 }}>
              {cur.emoji} <strong>{cur.word}</strong> ({cur.tag}) — {cur.desc}
            </div>
          </div>
        </div>
      );
    }

    case 'descriptive-words-expressions': {
      const senses = [
        { icon: '👀', sense: 'Sight', words: 'sparkling · golden' },
        { icon: '👂', sense: 'Sound', words: 'chirping · rustling' },
        { icon: '👃', sense: 'Smell', words: 'fragrant · sweet' },
      ];
      const cur = senses[step % senses.length];
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🎨 Five-Sense Paint Splash</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>Splash Next Sense →</button>
          </div>
          <div className="anim-twin-row">
            <div className="anim-card is-amber anim-pop">{cur.icon} {cur.sense}: {cur.words}</div>
          </div>
        </div>
      );
    }

    case 'commonly-misspelled': {
      const tricked = step % 2 === 1;
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🐀 Memory Trick: How to spell SEPARATE</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>
              {tricked ? 'Hide Trick' : 'Spot the Rat! 🐀'}
            </button>
          </div>
          <div className="anim-twin-row">
            <div className="anim-card is-blue" style={{ fontSize: 22, letterSpacing: 2 }}>
              sep{tricked ? <span style={{ background: '#fde047', padding: '0 6px', borderRadius: 8 }}>A RAT</span> : 'arat'}e
            </div>
          </div>
        </div>
      );
    }

    case 'idioms-expressions': {
      const flipped = step % 2 === 1;
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🍰 Idiom Magic Flip!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>
              {flipped ? 'Show Phrase' : 'Reveal Real Meaning ✨'}
            </button>
          </div>
          <div className="anim-twin-row">
            <div className={`anim-card ${flipped ? 'is-green' : 'is-amber'} anim-pop`} style={{ fontSize: 18 }}>
              {flipped ? '✨ Real Meaning: Super easy to do!' : '🍰 “It was a piece of cake!”'}
            </div>
          </div>
        </div>
      );
    }

    case 'everyday-vocabulary': {
      const places = [
        { icon: '📚', place: 'Library', words: 'borrow · return · shelf · quiet' },
        { icon: '🛒', place: 'Market', words: 'cashier · receipt · queue · basket' },
        { icon: '🩺', place: 'Clinic', words: 'nurse · thermometer · medicine' },
      ];
      const cur = places[step % places.length];
      return (
        <div className="anim-stage">
          <div className="anim-stage-head">
            <span>🗺️ Hop to a Real-Life Place!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => tap(step + 1)}>Visit Next Place →</button>
          </div>
          <div className="anim-twin-row">
            <div className="anim-card is-teal anim-pop">{cur.icon} <strong>{cur.place}:</strong> {cur.words}</div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
