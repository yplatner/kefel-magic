// Pure Web Audio API synthesizer + Hebrew SpeechSynthesis (works offline on iPad & Android!)

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let voiceEnabled = true;

export function setSoundEnabled(val: boolean) {
  soundEnabled = val;
}

export function setVoiceEnabled(val: boolean) {
  voiceEnabled = val;
  if (!val && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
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

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.16,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTap() {
  playTone(520, 0.08, 'triangle', 0.14);
}

export function playFlapOpen() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Crisp upward pitch pop like lifting a cardboard book flap
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.13);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);
}

export function playCountPip(stepIndex: number) {
  const pentatonic = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 987.77, 1174.66, 1318.51];
  const note = pentatonic[stepIndex % pentatonic.length];
  playTone(note, 0.14, 'triangle', 0.16);
}

export function playCorrect() {
  playTone(523.25, 0.16, 'triangle', 0.18, 0);
  playTone(659.25, 0.16, 'triangle', 0.18, 0.08);
  playTone(783.99, 0.22, 'triangle', 0.2, 0.16);
  playTone(1046.5, 0.34, 'sine', 0.18, 0.24);
}

export function playWrong() {
  playTone(260, 0.16, 'sine', 0.14, 0);
  playTone(220, 0.22, 'sine', 0.12, 0.1);
}

export function playStickerUnlock() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  notes.forEach((n, i) => {
    playTone(n, 0.22, 'triangle', 0.17, i * 0.075);
  });
}

export function stripNikud(text: string): string {
  return text.replace(/[\u0591-\u05C7]/g, '');
}

export function speakHebrew(text: string) {
  if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const clean = stripNikud(text)
      .replace(/×/g, ' כפול ')
      .replace(/÷/g, ' חלקי ')
      .replace(/=/g, ' שווה ');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'he-IL';
    utter.rate = 0.94;
    utter.pitch = 1.08;
    const voices = window.speechSynthesis.getVoices();
    const heVoice = voices.find((v) => v.lang.toLowerCase().startsWith('he'));
    if (heVoice) utter.voice = heVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Gracefully ignore if browser blocks speech synthesis
  }
}
