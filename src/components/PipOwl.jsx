// Cute flat SVG Pip the Owl mascot matching the Intellia360 Explorer warm cream banner
export function PipOwl({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Pip the Owl guide">
      {/* Ears */}
      <path d="M16 20 L14 8 L26 15 Z" fill="#6D28D9" />
      <path d="M48 20 L50 8 L38 15 Z" fill="#6D28D9" />
      {/* Body */}
      <ellipse cx="32" cy="36" rx="22" ry="22" fill="#7C3AED" />
      {/* Belly */}
      <ellipse cx="32" cy="43" rx="13" ry="12" fill="#DDD6FE" />
      {/* Wings */}
      <ellipse cx="12" cy="39" rx="6" ry="11" transform="rotate(-10 12 39)" fill="#5B21B6" />
      <ellipse cx="52" cy="39" rx="6" ry="11" transform="rotate(10 52 39)" fill="#5B21B6" />
      {/* Eyes */}
      <circle cx="24" cy="27" r="7.5" fill="#FFFFFF" />
      <circle cx="40" cy="27" r="7.5" fill="#FFFFFF" />
      <circle cx="24.5" cy="27.5" r="4" fill="#1E1B4B" />
      <circle cx="39.5" cy="27.5" r="4" fill="#1E1B4B" />
      <circle cx="26" cy="26" r="1.4" fill="#FFFFFF" />
      <circle cx="41" cy="26" r="1.4" fill="#FFFFFF" />
      {/* Beak */}
      <path d="M29 31 L35 31 L32 37 Z" fill="#F59E0B" />
      {/* Feet */}
      <path d="M25 56 L23 60 M28 56 L28 60 M36 56 L36 60 M39 56 L41 60" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
