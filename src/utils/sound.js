// Zero-overlap single-channel audio controller:
// 1. Plays static pre-generated ElevenLabs MP3 files from AUDIO_MANIFEST first
//    (zero API calls or secrets in browser code).
// 2. Falls back gracefully to browser SpeechSynthesis (en-GB) if a file is not yet
//    generated or fails to load.
// 3. Provides gentle Web Audio feedback tones (tap, correct, retry, celebrate).

import { getAudioPath } from '../data/audioManifest';
import { audioMap } from './audioMap';

let audioCtx = null;
let currentAudio = null;
let playbackToken = 0;
let pendingUnlockCleanup = null;
let state = { playing: false, loading: false, url: null, reason: null };
const listeners = new Set();

function clearPendingUnlock() {
  if (pendingUnlockCleanup) {
    try {
      pendingUnlockCleanup();
    } catch {
      // ignore
    }
    pendingUnlockCleanup = null;
  }
}

function emit(next) {
  state = next;
  for (const fn of listeners) {
    try {
      fn({ ...state });
    } catch {
      // ignore listener errors
    }
  }
}

export function subscribeAudioState(fn) {
  listeners.add(fn);
  fn({ ...state });
  return () => listeners.delete(fn);
}

export function stopNarration() {
  playbackToken += 1;
  clearPendingUnlock();

  if (currentAudio) {
    try {
      currentAudio.oncanplaythrough = null;
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.src = '';
    } catch {
      // ignore
    }
    currentAudio = null;
  }

  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }

  if (state.playing || state.loading || state.url || state.reason === 'blocked') {
    emit({ playing: false, loading: false, url: null, reason: 'stopped' });
  }
}

function fallbackSpeechSynthesis(text, token, tag) {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (token === playbackToken) emit({ playing: false, loading: false, url: null });
    return false;
  }
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    utter.rate = 0.9;
    utter.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const gbVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-gb'));
    if (gbVoice) utter.voice = gbVoice;

    emit({ playing: true, loading: false, url: tag });
    utter.onend = () => {
      if (token !== playbackToken) return;
      emit({ playing: false, loading: false, url: null, reason: 'ended' });
    };
    utter.onerror = () => {
      if (token !== playbackToken) return;
      emit({ playing: false, loading: false, url: null });
    };

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    if (token === playbackToken) emit({ playing: false, loading: false, url: null });
    return false;
  }
}

function lookupAudioUrl(text) {
  if (!text) return null;
  const trimmed = text.trim();
  if (audioMap[trimmed]) return audioMap[trimmed];
  const normalized = trimmed.replace(/\s+/g, ' ');
  return audioMap[normalized] || null;
}

export function playAudioFile(fileUrl, fallbackText, enabled, tag = fileUrl) {
  stopNarration();
  if (!enabled || typeof window === 'undefined') return false;

  const token = playbackToken;
  const resolvedUrl = fileUrl || lookupAudioUrl(fallbackText);
  if (!resolvedUrl || typeof Audio === 'undefined') {
    return fallbackSpeechSynthesis(fallbackText, token, tag);
  }

  const audio = new Audio();
  audio.preload = 'auto';
  audio.playbackRate = 0.88;
  audio.src = resolvedUrl;
  currentAudio = audio;
  emit({ playing: false, loading: true, url: tag, reason: null });

  const failToFallback = () => {
    if (token !== playbackToken) return;
    currentAudio = null;
    if (fallbackText) fallbackSpeechSynthesis(fallbackText, token, tag);
    else emit({ playing: false, loading: false, url: null, reason: 'error' });
  };

  audio.onended = () => {
    if (token !== playbackToken) return;
    currentAudio = null;
    emit({ playing: false, loading: false, url: null, reason: 'ended' });
  };
  audio.onerror = failToFallback;

  const p = audio.play();
  if (p && typeof p.then === 'function') {
    p.then(() => {
      if (token === playbackToken) emit({ playing: true, loading: false, url: tag, reason: null });
    }).catch((err) => {
      if (token !== playbackToken) return;
      // Browser blocked autoplay before user gesture: report 'blocked' cleanly
      // and attach removable gesture listeners so the next interaction resumes cleanly.
      if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
        currentAudio = null;
        const blocked = err.name === 'NotAllowedError';
        emit({ playing: false, loading: false, url: null, reason: blocked ? 'blocked' : 'aborted' });
        if (blocked && typeof window !== 'undefined') {
          const resumeOnce = () => {
            clearPendingUnlock();
            if (token === playbackToken) {
              playAudioFile(resolvedUrl, fallbackText, true, tag);
            }
          };
          pendingUnlockCleanup = () => {
            window.removeEventListener('pointerdown', resumeOnce, true);
            window.removeEventListener('keydown', resumeOnce, true);
          };
          window.addEventListener('pointerdown', resumeOnce, { once: true, capture: true });
          window.addEventListener('keydown', resumeOnce, { once: true, capture: true });
        }
        return;
      }
      failToFallback();
    });
  }
  return true;
}

export function playAudioById(id, fallbackText, enabled) {
  const fileUrl = getAudioPath(id);
  return playAudioFile(fileUrl, fallbackText, enabled, id);
}

export function speakText(text, enabled, tag = text) {
  const fileUrl = getAudioPath(tag) || lookupAudioUrl(text);
  if (fileUrl) return playAudioFile(fileUrl, text, enabled, tag);
  stopNarration();
  if (!enabled || !text) return false;
  return fallbackSpeechSynthesis(text, playbackToken, tag);
}

function getCtx() {
  try {
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, offset, dur, gainPeak = 0.045, type = 'sine') {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime + offset);
    g.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
    g.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + offset + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(ctx.currentTime + offset);
    o.stop(ctx.currentTime + offset + dur + 0.02);
  } catch {
    // ignore
  }
}

export function playSound(kind, enabled) {
  if (!enabled) return;
  if (kind === 'tap') tone(520, 0, 0.06, 0.03, 'triangle');
  else if (kind === 'correct') {
    tone(523.25, 0, 0.12, 0.05);
    tone(659.25, 0.08, 0.13, 0.05);
    tone(783.99, 0.16, 0.18, 0.05);
  } else if (kind === 'retry') {
    tone(320, 0, 0.1, 0.04, 'triangle');
    tone(280, 0.09, 0.12, 0.04, 'triangle');
  } else if (kind === 'celebrate') {
    tone(523.25, 0, 0.12, 0.06);
    tone(659.25, 0.1, 0.12, 0.06);
    tone(783.99, 0.2, 0.12, 0.06);
    tone(1046.5, 0.3, 0.28, 0.065);
  }
}
