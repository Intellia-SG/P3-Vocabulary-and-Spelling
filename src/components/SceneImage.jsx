import { useState } from 'react';

export function SceneImage({ src, alt, className = '', fallback = null }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return fallback;
  return <img src={src} alt={alt} className={`scene-img ${className}`} onError={() => setFailed(true)} />;
}
