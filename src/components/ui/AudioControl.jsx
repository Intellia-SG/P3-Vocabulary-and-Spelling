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
  compact = false,
  className = '',
}) {
  const [audio, setAudio] = useState({ playing: false, loading: false, url: null, reason: null });
  useEffect(() => subscribeAudioState(setAudio), []);

  const isThis = audio.url === audioId && (audio.playing || audio.loading);

  const handleClick = () => {
    if (!soundEnabled) return;
    if (isThis) stopNarration();
    else playAudioById(audioId, text, soundEnabled);
  };

  const btnClasses = v2
    ? `v2-btn v2-btn-${isThis ? 'amber' : variant === 'outline' ? 'teal' : variant} v2-btn-${size} ${className}`.trim()
    : `ds-btn ds-btn-${isThis ? 'accent' : variant} ds-btn-${size} ${className}`.trim();

  const iconSize = compact ? 14 : v2 ? 16 : 15;
  const ariaLabel = !soundEnabled
    ? 'Sound is muted'
    : isThis
    ? `${stopLabel} ${v2 ? 'narration' : 'audio'}`
    : `${label} ${v2 ? 'narration' : 'audio'}`;

  return (
    <button
      type="button"
      className={btnClasses}
      disabled={!soundEnabled}
      onClick={handleClick}
      aria-pressed={isThis}
      aria-label={ariaLabel}
      title={soundEnabled ? (isThis ? stopLabel : label) : 'Turn on sound in the top bar to listen'}
      style={compact ? { minWidth: 36, minHeight: 36, padding: '0 9px' } : undefined}
    >
      {v2 && isThis && audio.playing ? (
        <span className="v2-eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Icon name={isThis ? 'stop' : soundEnabled ? 'sound-on' : 'sound-off'} size={iconSize} />
      )}
      {compact ? null : (
        <span>{!soundEnabled ? 'Muted' : audio.loading && audio.url === audioId ? 'Loading…' : isThis ? stopLabel : label}</span>
      )}
    </button>
  );
}
