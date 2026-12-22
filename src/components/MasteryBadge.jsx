export function MasteryBadge({ size = 132 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 132 132" role="img" aria-label="Writing Explorer Mastery Badge">
      <path d="M40 82 L28 124 L50 112 L60 126 L66 90 Z" fill="#4F46E5" />
      <path d="M92 82 L104 124 L82 112 L72 126 L66 90 Z" fill="#0F766E" />
      <circle cx="66" cy="56" r="44" fill="#FBBF24" stroke="#B45309" strokeWidth="4" />
      <circle cx="66" cy="56" r="35" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="3" />
      <path d="M66 28 L73 45 L91 46 L77 58 L81 76 L66 66 L51 76 L55 58 L41 46 L59 45 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="66" y="83" textAnchor="middle" fill="#4C1D95" fontFamily="Nunito, sans-serif" fontSize="9" fontWeight="800">
        MASTERED
      </text>
    </svg>
  );
}
