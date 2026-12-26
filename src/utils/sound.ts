// Warm studio-style Web Audio marimba/celesta SFX + pre-recorded natural Israeli Hebrew neural MP3 voiceover!
// Zero robotic browser speechSynthesis — works identically & warmly on iPad Safari, Android Chrome, and Desktop.

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let voiceEnabled = true;
let voiceEl: HTMLAudioElement | null = null;

function ensureVoiceEl(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!voiceEl) {
    voiceEl = new Audio();
    voiceEl.preload = 'auto';
  }
  return voiceEl;
}

// Unlock Web Audio + HTMLAudio cleanly on first touch (important for iPad Safari!)
if (typeof window !== 'undefined') {
  const unlock = () => {
    const ctx = getCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('touchstart', unlock);
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

export function setSoundEnabled(val: boolean) {
  soundEnabled = val;
}

export function setVoiceEnabled(val: boolean) {
  voiceEnabled = val;
  if (!val) {
    stopVoice();
  }
}

export function stopVoice() {
  if (voiceEl) {
    try {
      voiceEl.pause();
      voiceEl.currentTime = 0;
    } catch {
      // ignore
    }
  }
}

export function playVoice(key: string) {
  if (!voiceEnabled) return;
  const el = ensureVoiceEl();
  if (!el) return;
  try {
    el.pause();
    el.src = `./voice/${key}.mp3?v=3`;
    el.currentTime = 0;
    el.volume = 0.96;
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  } catch {
    // Gracefully ignore autoplay restrictions
  }
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Warm wooden marimba / kalimba note with soft harmonic overtone + low-pass warmth
function playMarimbaNote(freq: number, duration = 0.28, gainPeak = 0.14, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2200, now);
  filter.frequency.exponentialRampToValueAtTime(700, now + duration);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  master.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  // Fundamental sine (warm wood body)
  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  // Soft 2nd harmonic (gentle sparkle, decays faster)
  const osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, now);
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.24, now);
  g2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.45);

  osc1.connect(filter);
  osc2.connect(g2);
  g2.connect(filter);
  filter.connect(master);
  master.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.03);
  osc2.stop(now + duration + 0.03);
}

export function playTap() {
  playMarimbaNote(587.33, 0.12, 0.11, 0);
}

export function playFlapOpen() {
  // Soft bubbly upward double-marimba pop
  playMarimbaNote(440, 0.14, 0.11, 0);
  playMarimbaNote(659.25, 0.2, 0.13, 0.055);
}

export function playCountPip(stepIndex: number) {
  // Warm major pentatonic harp scale
  const pentatonic = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 987.77, 1174.66, 1318.51];
  const note = pentatonic[stepIndex % pentatonic.length];
  playMarimbaNote(note, 0.22, 0.13, 0);
}

export function playCorrect() {
  // Joyful warm celesta major chord arpeggio
  playMarimbaNote(523.25, 0.28, 0.14, 0);
  playMarimbaNote(659.25, 0.28, 0.14, 0.075);
  playMarimbaNote(783.99, 0.34, 0.15, 0.15);
  playMarimbaNote(1046.5, 0.48, 0.15, 0.23);
}

export function playWrong() {
  // Very gentle soft low wooden knock (never harsh!)
  playMarimbaNote(311.13, 0.18, 0.1, 0);
  playMarimbaNote(261.63, 0.26, 0.09, 0.09);
}

export function playStickerUnlock() {
  // Magical fairy harp sparkle cascade
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
  notes.forEach((n, i) => {
    playMarimbaNote(n, 0.34, 0.13, i * 0.068);
  });
}
