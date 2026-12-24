// Expressive Chibi Anime SVG Actors (Pip, Leo, Mei) with lip-sync, blinking, and Manpu emotes
export function AnimeActor({ character = 'pip', mood = 'normal', speaking = false, size = 112 }) {
  const manpu =
    mood === 'confused' ? '💧❓' : mood === 'idea' ? '💡⚡' : mood === 'excited' ? '✨🌟' : null;

  return (
    <div className={`anime-actor-wrap ${speaking ? 'is-speaking' : ''} is-${mood}`} style={{ width: size, height: size }}>
      {manpu ? <span className="anime-manpu" aria-hidden="true">{manpu}</span> : null}

      {character === 'pip' ? (
        <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Pip the Owl">
          {/* Owl Body */}
          <ellipse cx="60" cy="70" rx="38" ry="38" fill="#0284c7" stroke="#0369a1" strokeWidth="3" />
          <ellipse cx="60" cy="78" rx="25" ry="26" fill="#fef3c7" />
          {/* Owl Ear Tufts */}
          <polygon points="28,38 22,18 44,30" fill="#0369a1" />
          <polygon points="92,38 98,18 76,30" fill="#0369a1" />
          {/* Animated Wings */}
          <ellipse cx="22" cy="74" rx="10" ry="20" fill="#0369a1" className={speaking ? 'anime-wing-left' : ''} />
          <ellipse cx="98" cy="74" rx="10" ry="20" fill="#0369a1" className={speaking ? 'anime-wing-right' : ''} />
          {/* Big Anime Eyes */}
          <circle cx="44" cy="54" r="13" fill="#ffffff" stroke="#0c4a6e" strokeWidth="2.5" />
          <circle cx="76" cy="54" r="13" fill="#ffffff" stroke="#0c4a6e" strokeWidth="2.5" />
          {mood === 'excited' ? (
            <>
              <path d="M36,54 Q44,45 52,54" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M68,54 Q76,45 84,54" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : (
            <g className="anime-eyes-blink">
              <circle cx="45" cy="54" r="7" fill="#0f172a" />
              <circle cx="75" cy="54" r="7" fill="#0f172a" />
              <circle cx="42" cy="51" r="2.5" fill="#ffffff" />
              <circle cx="72" cy="51" r="2.5" fill="#ffffff" />
            </g>
          )}
          {/* Rosy Cheeks */}
          <ellipse cx="32" cy="67" rx="6" ry="3.5" fill="#fda4af" opacity="0.8" />
          <ellipse cx="88" cy="67" rx="6" ry="3.5" fill="#fda4af" opacity="0.8" />
          {/* Beak with Lip-Sync */}
          <polygon points="54,61 66,61 60,72" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          {speaking ? <ellipse cx="60" cy="69" rx="4" ry="3.5" fill="#9a3412" className="anime-talk-mouth" /> : null}
        </svg>
      ) : (
        <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={character === 'mei' ? 'Mei' : 'Leo'}>
          {/* Shirt / Shoulders */}
          <path d="M26,114 C26,90 94,90 94,114 Z" fill={character === 'mei' ? '#f43f5e' : '#0ea5e9'} stroke="#0f172a" strokeWidth="2.5" />
          {/* Hair Back for Mei */}
          {character === 'mei' ? <circle cx="60" cy="56" r="40" fill="#451a03" /> : null}
          {/* Chibi Head */}
          <circle cx="60" cy="58" r="34" fill="#fde68a" stroke="#d97706" strokeWidth="2.5" />
          {/* Anime Hair Bangs */}
          {character === 'mei' ? (
            <>
              <path d="M26,52 C30,22 90,22 94,52 C82,36 68,44 60,34 C50,44 38,36 26,52 Z" fill="#451a03" />
              <circle cx="24" cy="48" r="8" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
              <circle cx="96" cy="48" r="8" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
            </>
          ) : (
            <path d="M24,54 C24,20 96,20 96,54 C84,36 72,42 62,28 C52,42 36,36 24,54 Z" fill="#1e293b" />
          )}
          {/* Big Glossy Anime Eyes */}
          {mood === 'excited' ? (
            <>
              <path d="M38,58 Q46,48 54,58" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M66,58 Q74,48 82,58" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : (
            <g className="anime-eyes-blink">
              <ellipse cx="46" cy="58" rx="6.5" ry="8" fill="#0f172a" />
              <ellipse cx="74" cy="58" rx="6.5" ry="8" fill="#0f172a" />
              <circle cx="43.5" cy="54.5" r="2.5" fill="#ffffff" />
              <circle cx="71.5" cy="54.5" r="2.5" fill="#ffffff" />
              <circle cx="47.5" cy="61" r="1.3" fill="#ffffff" />
              <circle cx="75.5" cy="61" r="1.3" fill="#ffffff" />
            </g>
          )}
          {/* Rosy Anime Cheeks */}
          <ellipse cx="35" cy="68" rx="6" ry="3.2" fill="#fb7185" opacity="0.65" />
          <ellipse cx="85" cy="68" rx="6" ry="3.2" fill="#fb7185" opacity="0.65" />
          {/* Mouth */}
          {speaking ? (
            <ellipse cx="60" cy="75" rx="6" ry="4.5" fill="#be123c" className="anime-talk-mouth" />
          ) : mood === 'confused' ? (
            <path d="M54,75 Q60,71 66,76" fill="none" stroke="#78350f" strokeWidth="2.8" strokeLinecap="round" />
          ) : (
            <path d="M52,72 Q60,80 68,72" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          )}
        </svg>
      )}
    </div>
  );
}
