import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGameEngine } from '../src/core/engine.js';
import { createRepository } from '../src/storage/repository.js';
import { createMemoryAdapter } from '../src/storage/adapters/memory.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

export function loadConfig() {
  return {
    game: json('src/config/game.config.json'),
    players: json('src/config/players.config.json'),
    categories: json('src/config/categories.config.json'),
    characters: json('src/config/characters.config.json'),
    levels: json('src/config/levels.config.json'),
    bonuses: json('src/config/bonuses.config.json'),
    achievements: json('src/config/achievements.config.json'),
    worlds: json('src/config/worlds.config.json'),
    themes: json('src/config/themes.config.json'),
  };
}

export function loadQuestions(categories) {
  const out = [];
  for (const c of categories.categories) if (c.questionSource) out.push(...json(`src/data/questions/${c.questionSource}.json`).questions);
  return out;
}

// A controllable clock: default 2026-03-10 10:00 Luxembourg time.
export function clock(iso = '2026-03-10T09:00:00Z') {
  let t = new Date(iso).getTime();
  const now = () => new Date(t);
  now.addDays = (n) => { t += n * 86400000; };
  now.set = (s) => { t = new Date(s).getTime(); };
  return now;
}

export function makeEngine({ config = loadConfig(), questions, store = new Map(), now = clock() } = {}) {
  const qs = questions || loadQuestions(config.categories);
  const repository = createRepository(createMemoryAdapter(store));
  return { engine: createGameEngine({ config, questions: qs, repository, now }), store, now, config, questions: qs };
}

// Test-only: read the answer key straight from the data files (the engine never exposes it).
export function answerKey(questions) {
  return Object.fromEntries(questions.map((q) => [q.id, q.correctAnswer]));
}

export function wrongAnswer(presented, key) {
  return presented.options.find((o) => o !== key[presented.id]);
}

// Plays `count` standard questions (default: one round of 20). Pass Infinity to play
// until every question has been answered.
export function playDay(engine, playerId, key, { correct = true, count = 20 } = {}) {
  const results = [];
  let next;
  while (results.length < count && (next = engine.nextQuestion(playerId))) {
    const q = next.question;
    results.push(engine.answerStandard(playerId, q.id, correct ? key[q.id] : wrongAnswer(q, key)));
  }
  return results;
}
