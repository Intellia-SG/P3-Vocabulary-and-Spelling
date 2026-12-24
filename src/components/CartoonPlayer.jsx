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
  const [isPlaying, setIsPlaying] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const [popupOpen, setPopupOpen] = useState(false);
  const [powerPicked, setPowerPicked] = useState(null);
  const [audio, setAudio] = useState({ playing: false, url: null, reason: null });
  const prevPlayingRef = useRef(false);

  const beatLines = story?.lines || [lesson.intro, lesson.definition, lesson.summary?.[0] || 'Great job!'];

  // Reset when episode changes
  useEffect(() => {
    stopNarration();
    setSceneIdx(0);
    setIsPlaying(true);
    setPopupOpen(false);
    setPowerPicked(null);
    return () => stopNarration();
  }, [lesson?.id]);

  // Subscribe to audio state for lip-sync AND natural-end auto-advance
  useEffect(() => {
    return subscribeAudioState((next) => {
      setAudio(next);
      const justEndedNaturally = prevPlayingRef.current && !next.playing && next.reason === 'ended';
      prevPlayingRef.current = next.playing;

      if (!justEndedNaturally || !isPlaying) return;

      if (sceneIdx === 0) {
        setTimeout(() => setSceneIdx(1), 550);
      } else if (sceneIdx === 1 && story?.powerPrompt && powerPicked !== story.powerAnswer) {
        setPopupOpen(true);
      } else if (sceneIdx === 2) {
        setTimeout(() => setSceneIdx(3), 700);
      }
    });
  }, [isPlaying, sceneIdx, story, powerPicked]);

  // Trigger voice when scene changes or play resumes
  const currentTag = `episode-${lesson.id}-beat-${sceneIdx}`;
  const currentLine =
    sceneIdx === 1 && story?.powerPrompt && !popupOpen
      ? `${beatLines[1]} ${story.powerPrompt}`
      : beatLines[sceneIdx] || '';

  useEffect(() => {
    if (!isPlaying || sceneIdx > 2) return undefined;
    if (soundEnabled && currentLine) {
      playAudioById(currentTag, currentLine, true);
      return () => stopNarration();
    }
    // Fallback auto-advance timer when sound is muted
    const timer = setTimeout(() => {
      if (sceneIdx === 0) setSceneIdx(1);
      else if (sceneIdx === 1 && story?.powerPrompt && powerPicked !== story.powerAnswer) setPopupOpen(true);
      else if (sceneIdx === 2) setSceneIdx(3);
    }, 4500);
    return () => clearTimeout(timer);
  }, [lesson?.id, sceneIdx, isPlaying, soundEnabled]);

  const togglePlay = () => {
    playSound('tap', soundEnabled);
    if (isPlaying) {
      stopNarration();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const jumpTo = (idx) => {
    stopNarration();
    playSound('tap', soundEnabled);
    setPopupOpen(false);
    setSceneIdx(idx);
    setIsPlaying(true);
  };

  const handlePowerPick = (choice) => {
    setPowerPicked(choice);
    if (choice === story.powerAnswer) {
      playSound('celebrate', soundEnabled);
      playAudioById(`episode-${lesson.id}-win`, story.powerWin, soundEnabled);
      setTimeout(() => {
        setPopupOpen(false);
        setSceneIdx(2);
      }, 1800);
    } else {
      playSound('retry', soundEnabled);
      playAudioById('feedback-try-again', 'Check the hint and try another answer.', soundEnabled);
    }
  };

  const heroActor = hero === 'mei' ? 'mei' : 'leo';
  const leftSpeaking = audio.playing && sceneIdx !== 1;
  const rightSpeaking = audio.playing && sceneIdx === 1;
  const leftMood = sceneIdx === 0 ? 'confused' : sceneIdx === 2 ? 'excited' : 'normal';
  const rightMood = sceneIdx === 1 ? 'idea' : sceneIdx === 2 ? 'excited' : 'normal';
  const timelinePct = sceneIdx === 0 ? 25 : sceneIdx === 1 ? 50 : sceneIdx === 2 ? 75 : 100;

  return (
    <div className="cinema-shell">
      {/* Top Show Title Bar */}
      <div className="cinema-top-strip">
        <button type="button" className="cinema-chip-btn" onClick={() => { stopNarration(); onBackToEpisodes(); }}>
          ◀ Episodes
        </button>
        <div className="cinema-ep-title">
          🎬 Ep. {lesson.number}: <strong>{lesson.title}</strong>
        </div>
        <button type="button" className="cinema-chip-btn is-gold" onClick={() => { stopNarration(); onFinishWatch(); }}>
          ⭐ Quick Quiz →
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
                <span className="cinema-nameplate">{hero === 'mei' ? 'Mei (You)' : 'Leo (You)'}</span>
              </div>

              <div className="cinema-center-visual">
                <AnimatedTopicStage topicId={lesson.id} soundEnabled={soundEnabled} />
              </div>

              <div className="cinema-actor-slot">
                <AnimeActor character="pip" mood={rightMood} speaking={rightSpeaking} size={108} />
                <span className="cinema-nameplate">Pip the Owl</span>
              </div>
            </div>

            {/* Netflix / YouTube Kids Subtitle Bar */}
            {showCaptions ? (
              <div className="cinema-subtitles" aria-live="polite">
                <span className="cinema-sub-speaker">{sceneIdx === 1 ? '🦉 Pip:' : hero === 'mei' ? '👧 Mei:' : '🧒 Leo:'}</span>{' '}
                <span>{beatLines[sceneIdx]}</span>
              </div>
            ) : null}

            {/* Dora-Style Mid-Video Interactive Pop-Up Checkpoint */}
            {popupOpen && story?.powerPrompt ? (
              <div className="cinema-popup-overlay" role="dialog" aria-label="Interactive Story Checkpoint">
                <div className="cinema-popup-card anim-pop">
                  <div className="cinema-popup-badge">⏸ PAUSED · YOUR TURN!</div>
                  <h2 style={{ margin: '6px 0', fontSize: 20, color: '#0c4a6e' }}>{story.powerPrompt}</h2>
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
                          {pickedThis ? (right ? '🌟 ' : '↻ ') : '👉 '}{c}
                        </button>
                      );
                    })}
                  </div>
                  {powerPicked === story.powerAnswer ? (
                    <div className="exam-callout is-correct" style={{ marginTop: 10 }}>🌟 {story.powerWin} Resuming show…</div>
                  ) : powerPicked ? (
                    <div className="exam-callout is-retry" style={{ marginTop: 10 }}>↻ Oops! Pick the other one to continue the cartoon!</div>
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
                <span className="cinema-popup-badge" style={{ background: '#10b981' }}>🎮 EPISODE MINI-GAME</span>
                <button type="button" className="btn btn-teal btn-sm" onClick={onFinishWatch}>
                  ⭐ Take 2-Question Star Quiz →
                </button>
              </div>
              <VocabLab type={lesson.labType} />
            </div>
          </div>
        )}

        {/* Video Player Controls Bar at Bottom */}
        <div className="cinema-controls">
          <button type="button" className="cinema-play-btn" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? '⏸' : '▶'}
          </button>

          <div className="cinema-timeline">
            <div className="cinema-track">
              <div className="cinema-fill" style={{ width: `${timelinePct}%` }} />
            </div>
            <div className="cinema-markers">
              {[
                { idx: 0, label: '1. Story' },
                { idx: 1, label: '⚡ Checkpoint' },
                { idx: 2, label: '3. Reveal' },
                { idx: 3, label: '🎮 Game' },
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
            title="Toggle Subtitles"
          >
            CC
          </button>
        </div>
      </div>
    </div>
  );
}
