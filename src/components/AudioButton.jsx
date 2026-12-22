import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { playAudioById, stopNarration, subscribeAudioState } from '../utils/sound';

export function AudioButton({
  audioId,
  text,
  soundEnabled,
  label = 'Listen',
  stopLabel = 'Stop',
  compact = false,
  className = '',
}) {
  const [audio, setAudio] = useState({ playing: false, loading: false, url: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  const isThis = audio.url === audioId && (audio.playing || audio.loading);

  const handleClick = () => {
    if (!soundEnabled) return;
    if (isThis) stopNarration();
    else playAudioById(audioId, text, soundEnabled);
  };

  return (
    <button
      type="button"
      className={`btn btn-sm ${isThis ? 'btn-accent' : 'btn-outline'} ${className}`.trim()}
      disabled={!soundEnabled}
      onClick={handleClick}
      aria-pressed={isThis}
      aria-label={isThis ? `${stopLabel} audio` : `${label} audio`}
      title={soundEnabled ? (isThis ? stopLabel : label) : 'Sound is muted'}
      style={compact ? { minWidth: 36, padding: '0 9px' } : undefined}
    >
      <Icon name={isThis ? 'stop' : soundEnabled ? 'sound-on' : 'sound-off'} size={compact ? 14 : 15} />
      {compact ? null : (
        <span>{audio.loading && audio.url === audioId ? 'Loading…' : isThis ? stopLabel : label}</span>
      )}
    </button>
  );
}
