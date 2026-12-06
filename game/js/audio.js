// audio.js — every sound is synthesised with WebAudio: no audio files,
// nothing to download, fully offline. Wind is a looped noise bed whose
// volume follows the storm level; the horn, bell and footsteps are short
// one-shot voices. Created lazily on the first user gesture.

let ctx = null;
let windGain = null;
let windFilter = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // Wind bed: looping brown-ish noise through a low-pass filter.
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  windFilter = ctx.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.value = 420;
  windGain = ctx.createGain();
  windGain.gain.value = 0;
  src.connect(windFilter).connect(windGain).connect(ctx.destination);
  src.start();
  return ctx;
}

// Call from the Begin button (a user gesture unlocks audio).
export function initAudio() {
  const c = ensureContext();
  if (c && c.state === 'suspended') c.resume();
}

export function setMuted(m) {
  muted = m;
  if (windGain) windGain.gain.value = m ? 0 : windLevel();
}

let stormLevel = 0;
export function setStormLevel(level) {
  stormLevel = level;
  if (windGain && !muted) {
    windGain.gain.linearRampToValueAtTime(windLevel(), ctx.currentTime + 2);
  }
}

function windLevel() {
  // 0: a breath of dusk air. 3: the gale at the height of the night.
  return [0.02, 0.05, 0.09, 0.13][stormLevel] ?? 0.02;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// The mail ship's horn: two low tones a fifth apart, long decay.
export function playHorn() {
  if (!ctx) return;
  tone(98, 2.6, 'sine', 0.16);
  tone(147, 2.6, 'sine', 0.10);
  tone(196, 1.8, 'triangle', 0.05, 0.05);
}

// A small hand bell for puzzle feedback.
export function playBell() {
  if (!ctx) return;
  tone(880, 1.4, 'sine', 0.10);
  tone(1318, 1.0, 'sine', 0.05, 0.02);
}

// Warm two-note chime when a puzzle step lands.
export function playChime() {
  if (!ctx) return;
  tone(523, 0.5, 'sine', 0.09);
  tone(784, 0.9, 'sine', 0.09, 0.12);
}

// Soft UI click.
export function playClick() {
  if (!ctx) return;
  tone(1200, 0.06, 'square', 0.03);
}

// A footstep: a short filtered noise tick.
export function playStep() {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const dur = 0.07;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 500;
  const g = ctx.createGain();
  g.gain.value = 0.12;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t0);
}
