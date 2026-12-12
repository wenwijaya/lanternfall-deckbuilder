// Procedural WebAudio: every sound is synthesised, no audio files ship.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch (err) {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  const ac = ensureContext();
  if (!ac || muted) return;
  try {
    if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    amp.gain.setValueAtTime(gain || 0.08, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (err) { /* audio is decoration, never fatal */ }
}

function noiseBurst(dur, gain, delay) {
  const ac = ensureContext();
  if (!ac || muted) return;
  try {
    const t0 = ac.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const amp = ac.createGain();
    amp.gain.setValueAtTime(gain || 0.12, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(amp).connect(ac.destination);
    src.start(t0);
  } catch (err) { /* ignore */ }
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.05); },
  card() { noiseBurst(0.09, 0.05); tone(440, 0.09, 'triangle', 0.04, 620); },
  hit() { noiseBurst(0.16, 0.16); tone(150, 0.18, 'sawtooth', 0.07, 60); },
  heavyHit() { noiseBurst(0.28, 0.22); tone(90, 0.3, 'sawtooth', 0.1, 40); },
  block() { tone(300, 0.14, 'square', 0.045, 210); tone(520, 0.1, 'triangle', 0.04); },
  poison() { tone(520, 0.22, 'sine', 0.06, 180); },
  coin() { tone(988, 0.09, 'square', 0.035); tone(1319, 0.16, 'square', 0.035, null, 0.07); },
  heal() { tone(523, 0.2, 'sine', 0.06); tone(659, 0.24, 'sine', 0.06, null, 0.1); tone(784, 0.3, 'sine', 0.05, null, 0.2); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, 110); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.07, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.07, null, i * 0.17)); },
  turn() { tone(392, 0.12, 'triangle', 0.05, 523); },
};
