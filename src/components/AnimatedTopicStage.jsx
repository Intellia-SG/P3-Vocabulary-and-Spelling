import { useState } from 'react';
import { playSound } from '../utils/sound';

export function AnimatedTopicStage({ topicId, soundEnabled }) {
  const [replayKey, setReplayKey] = useState(0);
  const [mode, setMode] = useState(0);

  const replay = () => {
    playSound('tap', soundEnabled);
    setReplayKey((k) => k + 1);
    setMode((m) => m + 1);
  };

  switch (topicId) {
    case 'synonyms-antonyms': {
      const isOpp = mode % 2 === 1;
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>⚖️ {isOpp ? 'Antonyms = Opposite Ends!' : 'Synonyms = Twin Words!'}</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>
              {isOpp ? '▶ Play Same (=)' : '▶ Play Opposite (↔)'}
            </button>
          </div>
          {isOpp ? (
            <div className="anim-svg-box">
              <svg viewBox="0 0 420 150" width="100%" style={{ maxWidth: 420 }}>
                <polygon points="210,104 190,136 230,136" fill="#0284c7" />
                <g className="svg-seesaw-rock">
                  <rect x="50" y="96" width="320" height="10" rx="5" fill="#f59e0b" />
                  <rect x="58" y="34" width="120" height="54" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
                  <text x="118" y="67" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0369a1">🐘 giant</text>
                  <rect x="242" y="34" width="120" height="54" rx="14" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2.5" />
                  <text x="302" y="67" textAnchor="middle" fontSize="16" fontWeight="800" fill="#be123c">🐭 tiny</text>
                </g>
              </svg>
            </div>
          ) : (
            <div className="anim-svg-box">
              <div className="anim-twin-row">
                <div className="anim-card is-blue anim-float-a">😊 happy</div>
                <div className="anim-symbol">=</div>
                <div className="anim-card is-green anim-float-b">😄 glad</div>
              </div>
              <p className="anim-caption">Same meaning! They float together like twins.</p>
            </div>
          )}
        </div>
      );
    }

    case 'homophones-confused': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🔊 Same Sound (/siː/) — Different Pictures!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-twin-row">
              <div className="anim-card is-blue anim-slide-left">
                <span className="anim-blink" style={{ display: 'inline-block' }}>👀</span> <strong>see</strong> (with eyes)
              </div>
              <div className="anim-symbol">≠</div>
              <div className="anim-card is-teal anim-slide-right">
                <span className="anim-wave" style={{ display: 'inline-block' }}>🌊</span> <strong>sea</strong> (ocean)
              </div>
            </div>
            <p className="anim-caption">Both sound like “see”, but spelling shows which one!</p>
          </div>
        </div>
      );
    }

    case 'compound-words': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🧲 Watch Two Words Snap Into One!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay Snap</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-merge-stage">
              <div className="anim-card is-amber anim-merge-left">☀️ sun</div>
              <div className="anim-symbol anim-merge-plus">+</div>
              <div className="anim-card is-rose anim-merge-right">🌸 flower</div>
              <div className="anim-card is-green anim-merge-result">🌻 sunflower!</div>
            </div>
            <p className="anim-caption">Two whole words snap together with zero spaces!</p>
          </div>
        </div>
      );
    }

    case 'prefixes-suffixes': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🚂 Word Train: Front Engine + Root + Back Car</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay Train</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-train-track">
              <div className="anim-train-car anim-card is-rose">im- (not)</div>
              <div className="anim-train-hook">🔗</div>
              <div className="anim-train-car anim-card is-blue">possible</div>
              <div className="anim-train-hook">🔗</div>
              <div className="anim-train-car anim-card is-amber">-ly (how)</div>
            </div>
            <p className="anim-caption">Prefixes hook onto the front, suffixes hook onto the back!</p>
          </div>
        </div>
      );
    }

    case 'word-families-roots': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🌳 Watch the Word Family Grow!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Regrow Tree</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-twin-row" style={{ marginBottom: 10 }}>
              <span className="anim-card is-green anim-bloom-1">🌿 kinder</span>
              <span className="anim-card is-green anim-bloom-2">🌿 kindly</span>
              <span className="anim-card is-green anim-bloom-3">🌿 kindness</span>
              <span className="anim-card is-rose anim-bloom-4">🍂 unkind</span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div className="anim-card is-amber" style={{ display: 'inline-block' }}>🪵 Root Trunk: kind</div>
            </div>
          </div>
        </div>
      );
    }

    case 'contractions-expanded': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>💥 Watch the “o” Pop Out &amp; Apostrophe Drop In!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay Pop</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-twin-row">
              <span className="anim-card is-blue">do</span>
              <span className="anim-symbol">+</span>
              <span className="anim-card is-blue">
                n<span className="anim-pop-o">o</span>t
              </span>
              <span className="anim-symbol">→</span>
              <span className="anim-card is-green anim-result-delay" style={{ fontSize: 22 }}>
                don<span className="anim-drop-apos">’</span>t
              </span>
            </div>
            <p className="anim-caption">The apostrophe (’) sits right where the letter popped out!</p>
          </div>
        </div>
      );
    }

    case 'contextual-vocabulary': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🔍 Detective Magnifier Sweeping for Clues</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay Scan</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-scan-line">
              <span className="anim-magnifier" aria-hidden="true">🔍</span>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                “The vase is <span className="anim-highlight-blue">fragile</span>, so{' '}
                <span className="anim-clue-glow">hold it gently</span>.”
              </p>
            </div>
            <p className="anim-caption">Clue spotted: “hold it gently” → fragile means easily broken!</p>
          </div>
        </div>
      );
    }

    case 'emotions-actions-personalities': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🎭 Animated Feelings, Actions &amp; Traits</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-twin-row">
              <div className="anim-card is-blue anim-float-a">🤩 <strong>thrilled</strong> (excited)</div>
              <div className="anim-card is-amber anim-creep">🤫 <strong>tiptoed</strong> (quiet steps)</div>
              <div className="anim-card is-green anim-float-b">🤝 <strong>generous</strong> (shares)</div>
            </div>
          </div>
        </div>
      );
    }

    case 'descriptive-words-expressions': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🎨 Five-Sense Paint Splashes</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay Splash</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-twin-row">
              <div className="anim-card is-amber anim-bloom-1">👀 sparkling</div>
              <div className="anim-card is-blue anim-bloom-2">👂 chirping</div>
              <div className="anim-card is-rose anim-bloom-3">👃 fragrant</div>
              <div className="anim-card is-green anim-bloom-4">😋 juicy</div>
            </div>
            <p className="anim-caption">Paint with sight, sound, smell, and taste words!</p>
          </div>
        </div>
      );
    }

    case 'commonly-misspelled': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🐀 Watch the Rat Peek Inside SEPARATE!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay Trick</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-twin-row">
              <div className="anim-card is-blue" style={{ fontSize: 24, letterSpacing: 2 }}>
                sep<span className="anim-rat-glow">A RAT</span>e <span className="anim-rat-peek">🐀</span>
              </div>
            </div>
            <p className="anim-caption">Never write “seperate” — spot A RAT in the middle!</p>
          </div>
        </div>
      );
    }

    case 'idioms-expressions': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🍰 Idiom Magic Flip! (Tap or Watch)</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>
              {mode % 2 === 1 ? 'Show Idiom' : 'Flip Meaning ✨'}
            </button>
          </div>
          <div className="anim-svg-box">
            <div className={`anim-flip-card ${mode % 2 === 1 ? 'is-flipped' : ''}`} onClick={replay} role="button" tabIndex={0}>
              <div className="anim-flip-face anim-card is-amber">🍰 “It was a piece of cake!” (Tap to flip)</div>
              <div className="anim-flip-face anim-flip-back anim-card is-green">✨ Real Meaning: Super easy to do!</div>
            </div>
          </div>
        </div>
      );
    }

    case 'everyday-vocabulary': {
      return (
        <div className="anim-stage" key={replayKey}>
          <div className="anim-stage-head">
            <span>🚌 Hop Around Town for Everyday Words!</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={replay}>↻ Replay Ride</button>
          </div>
          <div className="anim-svg-box">
            <div className="anim-twin-row">
              <div className="anim-card is-blue anim-bloom-1">📚 Library: borrow</div>
              <div className="anim-card is-green anim-bloom-2">🛒 Market: receipt</div>
              <div className="anim-card is-rose anim-bloom-3">🩺 Clinic: nurse</div>
            </div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
