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
  v2 = false,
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

  const btnClasses = v2
    ? `v2-btn v2-btn-${isThis ? 'amber' : variant === 'outline' ? 'teal' : variant} v2-btn-${size} ${className}`.trim()
    : `ds-btn ds-btn-${isThis ? 'accent' : variant} ds-btn-${size} ${className}`.trim();

  return (
    <button
      type="button"
      className={btnClasses}
      disabled={!soundEnabled}
      onClick={handleClick}
      aria-pressed={isThis}
      aria-label={soundEnabled ? (isThis ? `${stopLabel} narration` : `${label} narration`) : 'Sound is muted'}
      title={soundEnabled ? (isThis ? stopLabel : label) : 'Turn on sound in the top bar to listen'}
    >
      {v2 && isThis && audio.playing ? (
        <span className="v2-eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Icon name={isThis ? 'stop' : soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
      )}
      <span>{!soundEnabled ? 'Muted' : audio.loading && audio.url === audioId ? 'Loading…' : isThis ? stopLabel : label}</span>
    </button>
  );
}
