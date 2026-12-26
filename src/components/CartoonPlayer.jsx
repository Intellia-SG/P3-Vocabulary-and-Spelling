import { useEffect, useRef, useState } from 'react';
import { AnimeActor } from './AnimeActors';
import { AnimatedTopicStage } from './AnimatedTopicStage';
import { VocabLab } from '../labs/VocabLabs';
import { playAudioById, playSound, stopNarration, subscribeAudioState } from '../utils/sound';

// 4-part Interactive Cartoon Timeline:
// 0 = Scene 1 (Auto-plays)
// 1 = Scene 2 (Auto-plays narration, then pauses for Mid-Episode Interactive Pop-Up!)
// 2 = Scene 3 (Auto-plays Happy Ending + Concept Animation)
// 3 = Interactive Mini-Game Overlay inside the Video Player
export function CartoonPlayer({ lesson, hero = 'leo', soundEnabled, onFinishWatch, onBackToEpisodes }) {
  const story = lesson?.story;
  const [sceneIdx, setSceneIdx] = useState(0); // 0, 1, 2, 3
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [popupOpen, setPopupOpen] = useState(false);
  const [powerPicked, setPowerPicked] = useState(null);
  const [waitingForWinAdvance, setWaitingForWinAdvance] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [audio, setAudio] = useState({ playing: false, url: null, reason: null });
  const prevPlayingRef = useRef(false);
  const timersRef = useRef([]);

  const clearTimers = () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
  };

  const schedule = (fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  };

  const beatLines = story?.lines || [lesson.intro, lesson.definition, lesson.summary?.[0] || 'Great job!'];

  // Reset when episode changes & clean up all pending timers on unmount
  useEffect(() => {
    clearTimers();
    stopNarration();
    setSceneIdx(0);
    setIsPlaying(true);
    setPopupOpen(false);
    setPowerPicked(null);
    setWaitingForWinAdvance(false);
    setAudioBlocked(false);
    return () => {
      clearTimers();
      stopNarration();
    };
  }, [lesson?.id]);

  // Subscribe to audio state for lip-sync, autoplay-blocked recovery, and natural-end auto-advance
  useEffect(() => {
    return subscribeAudioState((next) => {
      setAudio(next);
      if (next.reason === 'blocked') {
        setAudioBlocked(true);
        setIsPlaying(false);
        prevPlayingRef.current = false;
        return;
      }
      if (next.playing) setAudioBlocked(false);

      const justEndedNaturally = prevPlayingRef.current && !next.playing && next.reason === 'ended';
      prevPlayingRef.current = next.playing;

      if (!justEndedNaturally) return;

      if (waitingForWinAdvance) {
        setWaitingForWinAdvance(false);
        schedule(() => {
          setPopupOpen(false);
          setSceneIdx(2);
        }, 450);
        return;
      }

      if (!isPlaying) return;

      if (sceneIdx === 0) {
        schedule(() => setSceneIdx(1), 550);
      } else if (sceneIdx === 1 && story?.powerPrompt && powerPicked !== story.powerAnswer) {
        setPopupOpen(true);
      } else if (sceneIdx === 1) {
        schedule(() => setSceneIdx(2), 550);
      } else if (sceneIdx === 2) {
        schedule(() => setSceneIdx(3), 700);
      }
    });
  }, [isPlaying, sceneIdx, story, powerPicked, waitingForWinAdvance]);

  // Trigger voice when scene changes or play resumes
  const currentTag = `episode-${lesson.id}-beat-${sceneIdx}`;
  const currentLine =
    sceneIdx === 1 && story?.powerPrompt && !popupOpen
      ? `${beatLines[1]} ${story.powerPrompt}`
      : beatLines[sceneIdx] || '';

  useEffect(() => {
    if (!isPlaying || sceneIdx > 2 || waitingForWinAdvance || popupOpen) return undefined;
    if (soundEnabled && currentLine) {
      playAudioById(currentTag, currentLine, true);
      return () => {
        clearTimers();
        stopNarration();
      };
    }
    // Fallback auto-advance timer when sound is muted
    const timer = schedule(() => {
      if (sceneIdx === 0) setSceneIdx(1);
      else if (sceneIdx === 1 && story?.powerPrompt && powerPicked !== story.powerAnswer) setPopupOpen(true);
      else if (sceneIdx === 1) setSceneIdx(2);
      else if (sceneIdx === 2) setSceneIdx(3);
    }, 4500);
    return () => {
      clearTimeout(timer);
      timersRef.current = timersRef.current.filter((t) => t !== timer);
    };
  }, [lesson?.id, sceneIdx, isPlaying, soundEnabled, popupOpen, waitingForWinAdvance, powerPicked]);

  const togglePlay = () => {
    playSound('tap', soundEnabled);
    clearTimers();
    if (isPlaying) {
      stopNarration();
      setIsPlaying(false);
    } else {
      setAudioBlocked(false);
      setIsPlaying(true);
    }
  };

  const jumpTo = (idx) => {
    clearTimers();
    stopNarration();
    playSound('tap', soundEnabled);
    setPopupOpen(false);
    setWaitingForWinAdvance(false);
    setAudioBlocked(false);
    setSceneIdx(idx);
    setIsPlaying(idx < 3);
  };

  const handlePowerPick = (choice) => {
    clearTimers();
    setPowerPicked(choice);
    if (choice === story.powerAnswer) {
      playSound('celebrate', soundEnabled);
      if (soundEnabled) {
        setWaitingForWinAdvance(true);
        playAudioById(`episode-${lesson.id}-win`, story.powerWin, true);
        // Safety cap only if browser never fires audio ended event
        schedule(() => {
          setWaitingForWinAdvance(false);
          setPopupOpen(false);
          setSceneIdx(2);
        }, 7000);
      } else {
        schedule(() => {
          setPopupOpen(false);
          setSceneIdx(2);
        }, 2000);
      }
    } else {
      playSound('retry', soundEnabled);
      playAudioById('feedback-try-again', 'Check the hint and try another answer.', soundEnabled);
    }
  };

  const heroActor = hero === 'mei' ? 'mei' : 'leo';
  const leftSpeaking = audio.playing && sceneIdx !== 1;
  const rightSpeaking = audio.playing && sceneIdx === 1;
  const leftMood = sceneIdx === 0 ? 'normal' : sceneIdx === 2 ? 'excited' : 'normal';
  const rightMood = sceneIdx === 1 ? 'idea' : sceneIdx === 2 ? 'excited' : 'normal';
  const timelinePct = sceneIdx === 0 ? 25 : sceneIdx === 1 ? 50 : sceneIdx === 2 ? 75 : 100;
  const speakerLabel = sceneIdx === 1 ? 'Pip:' : sceneIdx === 0 ? 'Story:' : hero === 'mei' ? 'Mei:' : 'Leo:';

  return (
    <div className="cinema-shell">
      {/* Top Show Title Bar */}
      <div className="cinema-top-strip">
        <button type="button" className="cinema-chip-btn" onClick={() => { clearTimers(); stopNarration(); onBackToEpisodes(); }}>
          ◀ Episodes
        </button>
        <div className="cinema-ep-title">
          Ep. {lesson.number}: <strong>{lesson.title}</strong>
        </div>
        <button type="button" className="cinema-chip-btn is-gold" onClick={() => { clearTimers(); stopNarration(); onFinishWatch(); }}>
          Play &amp; Try →
        </button>
      </div>

      {/* 16:9 Widescreen Cartoon Viewport */}
      <div className="cinema-screen">
        {/* Continuous Animated Cartoon Sky, Sun, Clouds & Backdrop */}
        <div className="cinema-bg-photo" style={{ backgroundImage: `url('${lesson.image}')` }} />
        <div className="cinema-bg-tint" />
        <div className="cinema-sun" aria-hidden="true">☀️</div>
        <div className="cinema-cloud c1" aria-hidden="true">☁️</div>
        <div className="cinema-cloud c2" aria-hidden="true">☁️</div>

        {/* Main Cartoon Action Stage */}
        {sceneIdx < 3 ? (
          <div className="cinema-stage-body">
            {/* Actors + Live Concept Animation */}
            <div className="cinema-cast-row">
              <div className="cinema-actor-slot">
                <AnimeActor character={heroActor} mood={leftMood} speaking={leftSpeaking} size={108} />
                <span className="cinema-nameplate">{hero === 'mei' ? 'Mei (Learner)' : 'Leo (Learner)'}</span>
              </div>

              <div className="cinema-center-visual">
                <AnimatedTopicStage topicId={lesson.id} soundEnabled={soundEnabled} />
              </div>

              <div className="cinema-actor-slot">
                <AnimeActor character="pip" mood={rightMood} speaking={rightSpeaking} size={108} />
                <span className="cinema-nameplate">Pip (Guide)</span>
              </div>
            </div>

            {audioBlocked ? (
              <div style={{ textAlign: 'center' }}>
                <button type="button" className="cinema-chip-btn is-gold" onClick={togglePlay}>
                  ▶ Tap Play to listen to Episode {lesson.number}
                </button>
              </div>
            ) : null}

            {/* Subtitle Bar */}
            {showCaptions ? (
              <div className="cinema-subtitles" aria-live="polite">
                <span className="cinema-sub-speaker">{speakerLabel}</span>{' '}
                <span>{beatLines[sceneIdx]}</span>
              </div>
            ) : null}

            {/* Mid-Video Interactive Pop-Up Checkpoint */}
            {popupOpen && story?.powerPrompt ? (
              <div className="cinema-popup-overlay" role="dialog" aria-modal="true" aria-label="Interactive Story Checkpoint">
                <div className="cinema-popup-card anim-pop">
                  <div className="cinema-popup-badge">YOUR TURN</div>
                  <h2 style={{ margin: '6px 0', fontSize: 20, color: '#0f172a' }}>{story.powerPrompt}</h2>
                  <div className="anime-power-choices" style={{ marginTop: 12 }}>
                    {story.powerChoices.map((c) => {
                      const pickedThis = powerPicked === c;
                      const right = c === story.powerAnswer;
                      return (
                        <button
                          key={c}
                          type="button"
                          className={`anime-power-card ${pickedThis ? (right ? 'is-win' : 'is-oops') : ''}`}
                          onClick={() => handlePowerPick(c)}
                        >
                          {pickedThis ? (right ? '✓ ' : '↻ ') : ''}{c}
                        </button>
                      );
                    })}
                  </div>
                  {powerPicked === story.powerAnswer ? (
                    <div className="exam-callout is-correct" style={{ marginTop: 10 }}>{story.powerWin}</div>
                  ) : powerPicked ? (
                    <div className="exam-callout is-retry" style={{ marginTop: 10 }}>Not quite — check the story clue above and try another choice.</div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          /* Scene 4: End-of-Episode Interactive Word Game Right Inside the Player */
          <div className="cinema-game-overlay">
            <div className="cinema-game-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <span className="cinema-popup-badge" style={{ background: '#0f766e' }}>EPISODE MINI-GAME</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { clearTimers(); stopNarration(); onFinishWatch(); }}>
                  Next: Play &amp; Rules →
                </button>
              </div>
              <VocabLab type={lesson.labType} soundEnabled={soundEnabled} />
            </div>
          </div>
        )}

        {/* Video Player Controls Bar at Bottom */}
        <div className="cinema-controls">
          <button type="button" className="cinema-play-btn" onClick={togglePlay} aria-label={isPlaying ? 'Pause episode' : 'Play episode'}>
            {isPlaying ? '⏸' : '▶'}
          </button>

          <div className="cinema-timeline">
            <div className="cinema-track">
              <div className="cinema-fill" style={{ width: `${timelinePct}%` }} />
            </div>
            <div className="cinema-markers">
              {[
                { idx: 0, label: '1. Story' },
                { idx: 1, label: '2. Checkpoint' },
                { idx: 2, label: '3. Reveal' },
                { idx: 3, label: '4. Game' },
              ].map((m) => (
                <button
                  key={m.idx}
                  type="button"
                  className={`cinema-marker ${sceneIdx === m.idx ? 'is-now' : sceneIdx > m.idx ? 'is-seen' : ''}`}
                  onClick={() => jumpTo(m.idx)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={`cinema-chip-btn ${showCaptions ? 'is-gold' : ''}`}
            onClick={() => setShowCaptions((c) => !c)}
            aria-pressed={showCaptions}
            aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
            title="Toggle Subtitles"
          >
            CC
          </button>
        </div>
      </div>
    </div>
  );
}
