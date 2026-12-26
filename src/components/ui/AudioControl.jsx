import { useEffect, useState } from 'react';
import { Icon } from '../Icons';
import { playAudioById, stopNarration, subscribeAudioState } from '../../utils/sound';

export function AudioControl({
  audioId,
  text,
  soundEnabled,
  label = 'Listen',
  stopLabel = 'Stop',
  variant = 'outline',
  size = 'sm',
  className = '',
}) {
  const [audio, setAudio] = useState({ playing: false, loading: false, url: null, reason: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  const isThis = audio.url === audioId && (audio.playing || audio.loading);

  const handleClick = () => {
    if (!soundEnabled) return;
    if (isThis) stopNarration();
    else playAudioById(audioId, text, true);
  };

  return (
    <button
      type="button"
      className={`ds-btn ds-btn-${isThis ? 'accent' : variant} ds-btn-${size} ${className}`.trim()}
      disabled={!soundEnabled}
      onClick={handleClick}
      aria-pressed={isThis}
      aria-label={soundEnabled ? (isThis ? `${stopLabel} narration` : `${label} narration`) : 'Sound is muted'}
      title={soundEnabled ? (isThis ? stopLabel : label) : 'Turn on sound in the top bar to listen'}
    >
      <Icon name={isThis ? 'stop' : soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
      <span>{!soundEnabled ? 'Muted' : audio.loading && audio.url === audioId ? 'Loading…' : isThis ? stopLabel : label}</span>
    </button>
  );
}
