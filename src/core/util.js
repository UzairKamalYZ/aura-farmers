// Small deterministic helpers shared by the engines (no React / storage imports).

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Seeded PRNG (mulberry32) so a player's daily selection is reproducible.
export function createRng(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : hashString(String(seed));
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Split `total` into integer parts proportional to `weights` (largest remainder method).
export function apportion(total, weights) {
  const keys = Object.keys(weights).filter((k) => weights[k] > 0);
  const sum = keys.reduce((s, k) => s + weights[k], 0);
  const result = {};
  if (!sum || total <= 0) {
    keys.forEach((k) => (result[k] = 0));
    return result;
  }
  const rema = [];
  let used = 0;
  keys.forEach((k) => {
    const exact = (weights[k] / sum) * total;
    result[k] = Math.floor(exact);
    used += result[k];
    rema.push([k, exact - result[k]]);
  });
  rema.sort((x, y) => y[1] - x[1]);
  for (let i = 0; used < total; i = (i + 1) % rema.length, used++) result[rema[i][0]] += 1;
  return result;
}

export function fill(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
}

export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const difficultyRank = (d) => Math.max(0, DIFFICULTIES.indexOf(d));
