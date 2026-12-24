import { useEffect, useState } from 'react';
import { AnimeActor } from './AnimeActors';
import { AnimatedTopicStage } from './AnimatedTopicStage';
import { AudioButton } from './AudioButton';
import { playAudioById, playSound, stopNarration, subscribeAudioState } from '../utils/sound';

export function AnimeStoryStage({ lesson, soundEnabled, onSkipToPlay }) {
  const story = lesson?.story;
  const [beat, setBeat] = useState(0); // 0 = Mix-Up, 1 = Pip + Hero Power Choice, 2 = Victory
  const [powerPicked, setPowerPicked] = useState(null);
  const [audio, setAudio] = useState({ playing: false, url: null });

  useEffect(() => subscribeAudioState(setAudio), []);

  useEffect(() => {
    setBeat(0);
    setPowerPicked(null);
    return () => stopNarration();
  }, [lesson?.id]);

  const beatLines = story?.lines || [lesson.intro, lesson.definition, lesson.summary?.[0] || 'Great job!'];
  const currentText = beat === 1 && !powerPicked && story?.powerPrompt ? `${beatLines[1]} ${story.powerPrompt}` : beatLines[beat];
  const currentTag = `episode-${lesson.id}-beat-${beat}`;

  useEffect(() => {
    if (!soundEnabled || !currentText) return undefined;
    playAudioById(currentTag, currentText, true);
    return () => stopNarration();
  }, [lesson?.id, beat, soundEnabled]);

  const handlePowerChoice = (choice) => {
    if (!story?.powerAnswer) return;
    setPowerPicked(choice);
    if (choice === story.powerAnswer) {
      playSound('celebrate', soundEnabled);
      playAudioById(`episode-${lesson.id}-win`, story.powerWin, soundEnabled);
    } else {
      playSound('retry', soundEnabled);
      playAudioById('feedback-try-again', 'Check the hint and try another answer.', soundEnabled);
    }
  };

  const isPowerSolved = !story?.powerAnswer || powerPicked === story.powerAnswer;
  const speaker = beat === 0 ? 'leo' : beat === 1 ? 'pip' : 'mei';
  const speakerName = speaker === 'pip' ? 'Pip the Owl' : speaker === 'mei' ? 'Mei' : 'Leo';
  const mood = beat === 0 ? 'confused' : beat === 1 ? (isPowerSolved ? 'excited' : 'idea') : 'excited';

  return (
    <div className="anime-episode-wrap">
      <div className="anime-stage-screen" style={{ backgroundImage: `linear-gradient(180deg, rgba(224,242,254,0.86), rgba(255,251,235,0.94)), url('${lesson.image}')` }}>
        <div className="anime-stage-topbar">
          <span className="anime-ep-badge">🎬 Episode {lesson.number} · Scene {beat + 1} of 3</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <AudioButton audioId={currentTag} text={currentText} soundEnabled={soundEnabled} compact label="Replay Voice" />
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                stopNarration();
                onSkipToPlay();
              }}
            >
              ⏭ Skip to Game
            </button>
          </div>
        </div>

        <div className="anime-stage-center">
          <AnimeActor character={speaker} mood={mood} speaking={audio.playing} size={118} />

          <div className={`anime-speech-bubble ${audio.playing ? 'is-glowing' : ''}`}>
            <div className="anime-speaker-tag">{speakerName}</div>
            <p className="anime-speech-text">{beatLines[beat]}</p>
          </div>
        </div>

        {beat === 1 && story?.powerPrompt ? (
          <div className="anime-power-box">
            <div className="anime-power-title">⚡ Help {speakerName}! Choose the Word Power:</div>
            <p className="anime-power-prompt">{story.powerPrompt}</p>
            <div className="anime-power-choices">
              {story.powerChoices.map((c) => {
                const pickedThis = powerPicked === c;
                const right = c === story.powerAnswer;
                return (
                  <button
                    key={c}
                    type="button"
                    className={`anime-power-card ${pickedThis ? (right ? 'is-win' : 'is-oops') : ''}`}
                    onClick={() => handlePowerChoice(c)}
                  >
                    {pickedThis ? (right ? '🌟 ' : '↻ ') : '⚡ '}{c}
                  </button>
                );
              })}
            </div>
            {powerPicked && powerPicked === story.powerAnswer ? (
              <div className="exam-callout is-correct anim-pop" style={{ marginTop: 10 }}>
                🌟 {story.powerWin}
              </div>
            ) : powerPicked ? (
              <div className="exam-callout is-retry" style={{ marginTop: 10 }}>
                ↻ Oops! Try the other Power Card!
              </div>
            ) : null}
          </div>
        ) : null}

        {beat === 2 ? (
          <div style={{ marginTop: 12 }}>
            <AnimatedTopicStage topicId={lesson.id} soundEnabled={soundEnabled} />
          </div>
        ) : null}

        <div className="anime-episode-controls">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={beat === 0}
            onClick={() => {
              stopNarration();
              playSound('tap', soundEnabled);
              setBeat((b) => Math.max(0, b - 1));
            }}
          >
            ◀ Prev Scene
          </button>

          {beat < 2 ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={beat === 1 && !isPowerSolved}
              onClick={() => {
                stopNarration();
                playSound('tap', soundEnabled);
                setBeat((b) => Math.min(2, b + 1));
              }}
            >
              {beat === 1 && !isPowerSolved ? 'Pick Power Card Above ↑' : 'Next Scene ▶'}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-teal btn-sm"
              onClick={() => {
                stopNarration();
                playSound('tap', soundEnabled);
                onSkipToPlay();
              }}
            >
              🧩 Play the Word Game! →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
