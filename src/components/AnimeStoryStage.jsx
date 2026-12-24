import { useEffect, useState } from 'react';
import { AnimeActor } from './AnimeActors';
import { AnimatedTopicStage } from './AnimatedTopicStage';
import { AudioButton } from './AudioButton';
import { playAudioById, playSound, stopNarration, subscribeAudioState } from '../utils/sound';

const LOCATIONS = {
  'synonyms-antonyms': 'Animal Museum',
  'homophones-confused': 'Seaside Boardwalk',
  'compound-words': 'Sunny Picnic Park',
  'prefixes-suffixes': "Wizard Pip's Study",
  'word-families-roots': 'School Library',
  'contractions-expanded': 'Puzzle Desk',
  'contextual-vocabulary': 'Mystery Bookshelf',
  'emotions-actions-personalities': 'School Courtyard',
  'descriptive-words-expressions': 'Flower Garden',
  'commonly-misspelled': "Detective's Office",
  'idioms-expressions': 'Cozy Tea Room',
  'everyday-vocabulary': 'Singapore Market',
};

export function AnimeStoryStage({ lesson, hero = 'leo', soundEnabled, onSkipToPlay }) {
  const story = lesson?.story;
  const [beat, setBeat] = useState(0); // 0 = Arrival POV, 1 = Pip + Hero Power Choice, 2 = Power-Up Celebration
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
  const heroName = hero === 'mei' ? 'Mei' : 'Leo';
  const partner = hero === 'mei' ? 'leo' : 'mei';
  const onStageNpc = beat === 1 ? 'pip' : beat === 0 ? 'pip' : partner;
  const npcLabel = onStageNpc === 'pip' ? '🦉 Pip the Owl is facing you' : `👋 ${onStageNpc === 'mei' ? 'Mei' : 'Leo'} cheers with you!`;
  const mood = beat === 0 ? 'idea' : beat === 1 ? (isPowerSolved ? 'excited' : 'confused') : 'excited';

  return (
    <div className="pov-world-bg">
      <div className="pov-bg-layer" style={{ backgroundImage: `url('${lesson.image}')` }} />
      <div className="pov-bg-scrim" />
      <span className="pov-sparkle s1" aria-hidden="true" />
      <span className="pov-sparkle s2" aria-hidden="true" />
      <span className="pov-sparkle s3" aria-hidden="true" />
      <span className="pov-sparkle s4" aria-hidden="true" />

      <div className="pov-foreground">
        <div className="anime-stage-topbar">
          <span className="pov-npc-tag">📍 {LOCATIONS[lesson.id] || lesson.title} · Scene {beat + 1}/3</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <AudioButton audioId={currentTag} text={currentText} soundEnabled={soundEnabled} compact label="Replay Voice" />
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ background: 'rgba(255,255,255,0.92)' }}
              onClick={() => {
                stopNarration();
                onSkipToPlay();
              }}
            >
              ⏭ Skip to Mini-Game
            </button>
          </div>
        </div>

        {/* First-Person POV Character Facing You */}
        <div className="pov-npc-stage">
          <AnimeActor character={onStageNpc} mood={mood} speaking={audio.playing} size={136} />
          <span className="pov-npc-tag">{npcLabel}</span>
        </div>

        {/* Bottom Visual-Novel Dialogue & Action Panel */}
        <div className="pov-dialogue-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
            <span className="pov-you-badge">
              {hero === 'mei' ? '👧' : '🧒'} Your POV ({heroName})
            </span>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#64748b' }}>
              {beat === 0 ? 'Tap Next to respond →' : beat === 1 ? 'Your Move!' : 'Quest Unlocked!'}
            </span>
          </div>

          <p className="anime-speech-text">{beatLines[beat]}</p>

          {beat === 1 && story?.powerPrompt ? (
            <div className="anime-power-box">
              <div className="anime-power-title">⚡ Your Turn, {heroName}! Pick the Right Move:</div>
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
                      {pickedThis ? (right ? '🌟 ' : '↻ ') : '👉 Say: "'}{c}{!pickedThis ? '"' : ''}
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
                  ↻ Not quite — try the other move!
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
              ◀ Back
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
                {beat === 1 && !isPowerSolved ? 'Make Your Move Above ↑' : 'Continue ▶'}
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
                🧩 Play Mini-Game! →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
