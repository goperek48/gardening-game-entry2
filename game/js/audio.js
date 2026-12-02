// audio.js — all sound is synthesized with WebAudio; no audio files, no
// network. The context is created lazily on the first user gesture.
let ctx = null;
let muted = false;
let rainNode = null;
let musicTimer = null;
let musicStep = 0;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; if (muted) stopRain(); return muted; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slide = 0) {
  if (muted) return;
  const c = ac(); const t = c.currentTime + when;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.1, freq = 1200, when = 0) {
  if (muted) return;
  const c = ac(); const t = c.currentTime + when;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start(t);
}
export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  plant() { tone(300, 0.12, 'sine', 0.14, 0, 120); noise(0.08, 0.05, 900); },
  water() { noise(0.35, 0.12, 2400); tone(520, 0.2, 'sine', 0.05, 0.05, -200); },
  harvest() { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.09); tone(784, 0.18, 'triangle', 0.12, 0.18); },
  coin() { tone(988, 0.08, 'square', 0.06); tone(1319, 0.16, 'square', 0.06, 0.07); },
  error() { tone(160, 0.15, 'sawtooth', 0.07, 0, -40); },
  spray() { noise(0.25, 0.1, 3600); },
  hoe() { noise(0.12, 0.12, 500); },
  levelup() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.15, 'triangle', 0.11, i * 0.09)); },
  bird() { tone(2400, 0.08, 'sine', 0.05, 0, 600); tone(2600, 0.08, 'sine', 0.04, 0.12, 500); },
  day() { tone(392, 0.15, 'triangle', 0.1); tone(523, 0.2, 'triangle', 0.1, 0.12); },
};
// Gentle pentatonic loop, one pluck per step; started once on first gesture.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 1047, 880, 659, 587, 523];
export function startMusic() {
  if (musicTimer || muted) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    tone(MELODY[musicStep % MELODY.length], 0.5, 'triangle', 0.035);
    musicStep += 1;
  }, 480);
}
export function startRain() {
  if (muted || rainNode) return;
  const c = ac();
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  const g = c.createGain(); g.gain.value = 0.045;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start();
  rainNode = src;
}
export function stopRain() {
  if (rainNode) { try { rainNode.stop(); } catch { /* already stopped */ } rainNode = null; }
}
