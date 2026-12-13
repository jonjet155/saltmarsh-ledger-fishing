// audio.js — WebAudio synthesis only: no audio files, every sound is built here.
// Cast whoosh, bobber plip, bite alarm, reel clicks, splash, coin chime, dawn birds.

import { G } from './state.js';

let ctx = null, master = null;
function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    return true;
  } catch (e) { return false; }
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (G.muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, filterFreq, vol = 0.25, delay = 0, sweepTo = null) {
  if (G.muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9;
  f.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t0);
}

export const sfx = {
  unlock() { ensure(); },
  cast() { noise(0.45, 600, 0.16, 0, 2400); tone(320, 0.3, 'sine', 0.05, 720); },
  plip() { tone(880, 0.14, 'sine', 0.18, 340); noise(0.12, 1800, 0.1); },
  nibble() { tone(1240, 0.07, 'triangle', 0.1, 900); },
  bite() { tone(1560, 0.12, 'square', 0.1); tone(1560, 0.12, 'square', 0.1, null, 0.14); noise(0.2, 1200, 0.14); },
  hook() { tone(520, 0.16, 'triangle', 0.2, 980); noise(0.18, 900, 0.16, 0, 300); },
  reel() { tone(2100 + Math.random() * 500, 0.03, 'square', 0.045); },
  strain() { tone(140, 0.2, 'sawtooth', 0.05, 110); },
  splash(big = false) { noise(big ? 0.7 : 0.4, 800, big ? 0.34 : 0.2, 0, 240); tone(300, 0.3, 'sine', 0.1, 90); },
  snap() { noise(0.16, 3200, 0.3); tone(1800, 0.25, 'sawtooth', 0.12, 240); },
  coin() { tone(1320, 0.1, 'triangle', 0.16); tone(1760, 0.22, 'triangle', 0.16, null, 0.09); },
  buy() { tone(880, 0.1, 'triangle', 0.16); tone(1174, 0.12, 'triangle', 0.16, null, 0.08); tone(1568, 0.24, 'triangle', 0.16, null, 0.16); },
  denied() { tone(220, 0.18, 'square', 0.08, 180); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.18, null, i * 0.13)); },
  bird() { const f = 2400 + Math.random() * 900; tone(f, 0.09, 'sine', 0.035, f * 1.3); tone(f * 1.1, 0.08, 'sine', 0.03, f * 0.9, 0.12); },
  ui() { tone(980, 0.05, 'triangle', 0.07); },
};
