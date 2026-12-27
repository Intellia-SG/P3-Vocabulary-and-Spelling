export function MasteryBadge({ size = 132, label = 'COMPLETE' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 132 132" role="img" aria-label={`Intellia Primary 3 Vocabulary Badge: ${label}`}>
      <path d="M40 82 L28 124 L50 112 L60 126 L66 90 Z" fill="#5b49db" />
      <path d="M92 82 L104 124 L82 112 L72 126 L66 90 Z" fill="#0d9488" />
      <circle cx="66" cy="56" r="44" fill="#ffb454" stroke="#9a4a04" strokeWidth="3.8" />
      <circle cx="66" cy="56" r="35" fill="#ffffff" stroke="#6d5ce7" strokeWidth="3" />
      <path d="M66 26 L72 42 L89 43 L76 53 L80 69 L66 60 L52 69 L56 53 L43 43 L60 42 Z" fill="#ffb454" stroke="#9a4a04" strokeWidth="2.2" strokeLinejoin="round" />
      <text x="66" y="84" textAnchor="middle" fill="#24213d" fontFamily="'Fredoka', sans-serif" fontSize="8.5" fontWeight="700" letterSpacing="0.04em">
        {label}
      </text>
    </svg>
  );
}
