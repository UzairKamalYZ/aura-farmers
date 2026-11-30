// Generates the game's original sound effects (synthesised, no third-party audio).
// Run: node scripts/generate-sounds.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
const RATE = 22050;
const OUT = new URL('../src/assets/sounds/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const f = (n) => 440 * Math.pow(2, (n - 69) / 12); // midi -> Hz

function render(seconds, fn) {
  const n = Math.floor(seconds * RATE);
  const data = new Float32Array(n);
  for (let i = 0; i < n; i++) data[i] = fn(i / RATE);
  return data;
}
function tone(t, start, dur, freq, vol = 0.3, { attack = 0.01, shape = 'sine', bend = 0 } = {}) {
  const x = t - start;
  if (x < 0 || x > dur) return 0;
  const env = Math.min(1, x / attack) * Math.pow(1 - x / dur, 2);
  const fr = freq * (1 + bend * (x / dur));
  const ph = 2 * Math.PI * fr * x;
  let s = Math.sin(ph);
  if (shape === 'bell') s = 0.6 * Math.sin(ph) + 0.25 * Math.sin(2 * ph) + 0.15 * Math.sin(3.01 * ph);
  if (shape === 'soft-square') s = Math.tanh(3 * Math.sin(ph)) * 0.6;
  return s * env * vol;
}
function save(name, data) {
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const g = peak > 0.9 ? 0.9 / peak : 1;
  const buf = Buffer.alloc(44 + data.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + data.length * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * g)) * 32767), 44 + i * 2));
  writeFileSync(new URL(name, OUT), buf);
}

save('correct.wav', render(0.7, (t) => [72, 76, 79, 84].reduce((s, n, i) => s + tone(t, i * 0.07, 0.45, f(n), 0.28, { shape: 'bell' }), 0)));
save('wrong.wav', render(0.6, (t) => tone(t, 0, 0.3, f(64), 0.22) + tone(t, 0.18, 0.4, f(60), 0.22)));
save('aura.wav', render(0.8, (t) => tone(t, 0, 0.8, f(76), 0.18, { bend: 0.5 }) + tone(t, 0.05, 0.7, f(83), 0.12, { shape: 'bell', bend: 0.5 })));
save('bonus.wav', render(1.0, (t) => [79, 83, 86, 91, 86, 91].reduce((s, n, i) => s + tone(t, i * 0.09, 0.4, f(n), 0.22, { shape: 'bell' }), 0)));
save('levelup.wav', render(1.6, (t) =>
  [[67, 0], [72, 0.15], [76, 0.3], [79, 0.45]].reduce((s, [n, st]) => s + tone(t, st, 0.3, f(n), 0.22, { shape: 'soft-square' }), 0) +
  [72, 76, 79, 84].reduce((s, n) => s + tone(t, 0.62, 0.95, f(n), 0.14, { shape: 'bell' }), 0)));
save('evolve.wav', render(2.4, (t) =>
  tone(t, 0, 1.2, f(60), 0.2, { bend: 1, attack: 0.6 }) + tone(t, 0, 1.2, f(67), 0.12, { bend: 1, attack: 0.6 }) +
  [72, 76, 79, 84, 88].reduce((s, n) => s + tone(t, 1.15, 1.2, f(n), 0.12, { shape: 'bell' }), 0)));
save('tap.wav', render(0.08, (t) => tone(t, 0, 0.07, f(88), 0.2, { attack: 0.002 })));

// Calm adventure loop (16 bars of an original arpeggio, ~19 s)
const prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const beat = 0.3;
const music = render(prog.length * 4 * 4 * beat, (t) => {
  const step = Math.floor(t / beat);
  const bar = Math.floor(step / 16) % prog.length;
  const chord = prog[bar];
  let s = 0;
  const pat = [0, 1, 2, 1, 2, 0, 1, 2];
  const n = chord[pat[step % 8]] + 12;
  s += tone(t, step * beat, beat * 1.8, f(n), 0.12, { shape: 'bell' });
  const barStart = Math.floor(t / (16 * beat)) * 16 * beat;
  s += tone(t, barStart, 16 * beat, f(chord[0] - 12), 0.1, { attack: 0.8 });
  return s;
});
save('music.wav', music);
console.log('sounds written');
