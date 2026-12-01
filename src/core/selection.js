// Question-selection engine: category balance, difficulty mix, history-aware, no repeats.
import { apportion, createRng, shuffle, difficultyRank, DIFFICULTIES } from './util.js';

export function difficultyMixForLevel(level, gameConfig) {
  const tiers = (gameConfig.difficultyDistribution || []).slice().sort((a, b) => a.minLevel - b.minLevel);
  let mix = { easy: 0.5, medium: 0.35, hard: 0.15 };
  for (const t of tiers) if (level >= t.minLevel) mix = t;
  return { easy: mix.easy, medium: mix.medium, hard: mix.hard };
}

// Lower = picked first. Unseen first, then questions answered wrong last time, then least seen.
function priority(id, history, rng) {
  const h = history[id];
  if (!h || !h.times) return rng();
  if (h.lastCorrect === false) return 1 + rng();
  return 2 + h.times + rng();
}

export function allocateCategories(count, pools, gameConfig) {
  const cats = Object.keys(pools).filter((c) => pools[c].length > 0);
  const weights = {};
  cats.forEach((c) => {
    const w = gameConfig.categoryDistribution?.[c];
    weights[c] = w !== undefined ? w : gameConfig.defaultCategoryWeight ?? 1;
  });
  const alloc = apportion(count, weights);
  cats.forEach((c) => { if (alloc[c] === undefined) alloc[c] = 0; });
  // Cap by availability and redistribute the shortfall to categories with spare questions.
  let surplus = 0;
  cats.forEach((c) => {
    if (alloc[c] > pools[c].length) { surplus += alloc[c] - pools[c].length; alloc[c] = pools[c].length; }
  });
  const byWeight = cats.slice().sort((a, b) => weights[b] - weights[a]);
  while (surplus > 0) {
    const open = byWeight.filter((c) => alloc[c] < pools[c].length);
    if (!open.length) break;
    for (const c of open) { if (!surplus) break; alloc[c] += 1; surplus -= 1; }
  }
  return alloc;
}

function pickFromCategory(pool, n, mix, history, rng) {
  const buckets = { easy: [], medium: [], hard: [] };
  pool.forEach((m) => (buckets[DIFFICULTIES.includes(m.difficulty) ? m.difficulty : 'medium'].push(m)));
  Object.values(buckets).forEach((b) => b.sort((x, y) => x._p - y._p));
  const targets = apportion(n, mix);
  const picked = [];
  // First pass: honour the difficulty mix.
  for (const d of DIFFICULTIES) {
    const take = Math.min(targets[d] || 0, buckets[d].length);
    picked.push(...buckets[d].splice(0, take));
  }
  // Second pass: fill shortages from the nearest difficulty.
  const rest = [...buckets.easy, ...buckets.medium, ...buckets.hard].sort((x, y) => x._p - y._p);
  while (picked.length < n && rest.length) picked.push(rest.shift());
  return picked;
}

// Order: gradually harder, spread categories, never more than `maxRun` in a row from one category.
export function orderQuestions(items, maxRun, rng) {
  const remaining = shuffle(items, rng).sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty));
  const out = [];
  const WINDOW = 4; // look-ahead keeps the difficulty curve smooth
  while (remaining.length) {
    const last = out.length ? out[out.length - 1].category : null;
    let run = 0;
    for (let i = out.length - 1; i >= 0 && out[i].category === last; i--) run++;
    let idx = remaining.slice(0, WINDOW).findIndex((x) => x.category !== last);
    if (idx === -1 && run >= maxRun) idx = remaining.findIndex((x) => x.category !== last);
    if (idx === -1) idx = 0;
    out.push(remaining.splice(idx, 1)[0]);
  }
  return out;
}

export function selectDailyQuestions({ bank, gameConfig, level = 1, history = {}, exclude = [], seed, count, mix: fixedMix }) {
  const rng = createRng(seed);
  const total = count ?? gameConfig.questionsPerRound ?? 20;
  const excluded = new Set(exclude);
  const pools = {};
  for (const m of bank.playable()) {
    if (excluded.has(m.id)) continue;
    (pools[m.category] = pools[m.category] || []).push({ ...m, _p: priority(m.id, history, rng) });
  }
  const alloc = allocateCategories(total, pools, gameConfig);
  const mix = fixedMix || difficultyMixForLevel(level, gameConfig);
  const chosen = [];
  for (const cat of Object.keys(alloc)) chosen.push(...pickFromCategory(pools[cat], alloc[cat], mix, history, rng));
  return orderQuestions(chosen, gameConfig.maxConsecutiveSameCategory || 2, rng).map((m) => m.id);
}

// One question for a bonus mission.
export function selectBonusQuestion({ bank, history = {}, exclude = [], difficulties, category, seed }) {
  const rng = createRng(seed);
  const excluded = new Set(exclude);
  const pool = bank
    .playable()
    .filter((m) => m.bonusEligible && !excluded.has(m.id) && (!category || m.category === category))
    .map((m) => ({ ...m, _p: priority(m.id, history, rng) }));
  if (!pool.length) return null;
  const prefs = difficulties && difficulties.length ? difficulties : DIFFICULTIES;
  for (const d of prefs) {
    const c = pool.filter((m) => m.difficulty === d).sort((a, b) => a._p - b._p);
    if (c.length) return c[0].id;
  }
  return pool.sort((a, b) => a._p - b._p)[0].id;
}
