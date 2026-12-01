import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEngine, answerKey, wrongAnswer, playDay, clock, loadConfig, loadQuestions } from './helpers.mjs';
import { levelInfo } from '../src/core/levels.js';
import { characterFor, stageForLevel } from '../src/core/characters.js';
import { unlockedWorldIds } from '../src/core/worlds.js';
import { validateContent } from '../src/core/validate.js';
import { createRepository } from '../src/storage/repository.js';
import { createMemoryAdapter } from '../src/storage/adapters/memory.js';
import { migrateProfile } from '../src/storage/migrations.js';

const setup = (opts) => { const e = makeEngine(opts); return { ...e, key: answerKey(e.questions), shared: e.questions.filter((q) => !q.players) }; };

test('1. Hamdan and Muhammad have independent profiles', () => {
  const { engine, key } = setup();
  playDay(engine, 'hamdan', key, { correct: true });
  assert.equal(engine.summary('hamdan').totalPoints >= 20, true);
  const m = engine.summary('muhammad');
  assert.equal(m.totalPoints, 0);
  assert.equal(m.today.answered, 0);
  assert.equal(m.character.family, 'fire-warrior');
  assert.equal(engine.summary('hamdan').character.family, 'lightning-warrior');
  assert.deepEqual(engine.achievements('muhammad').filter((a) => a.unlocked), []);
});

test('2. switching players keeps each player\'s progress', () => {
  const { engine, key } = setup();
  const q1 = engine.nextQuestion('hamdan').question;
  engine.answerStandard('hamdan', q1.id, key[q1.id]);
  const q2 = engine.nextQuestion('muhammad').question;
  engine.answerStandard('muhammad', q2.id, wrongAnswer(q2, key));
  // switch back
  assert.equal(engine.summary('hamdan').today.answered, 1);
  assert.equal(engine.summary('hamdan').today.correct, 1);
  assert.equal(engine.summary('muhammad').today.incorrect, 1);
  assert.equal(engine.nextQuestion('hamdan').index, 2);
});

test('3. no daily limit: play continues past 20 until every question is answered', () => {
  const { engine, key, shared: questions } = setup();
  for (const id of ['hamdan', 'muhammad']) {
    const first = playDay(engine, id, key);
    assert.equal(first.length, 20);
    assert.ok(engine.nextQuestion(id), 'a new round starts right after the first 20');
    assert.equal(engine.summary(id).today.goalReached, true);
    const all = [...first, ...playDay(engine, id, key, { count: Infinity })];
    assert.equal(all.length, questions.length);
    assert.equal(all.at(-1).finished, true);
    assert.equal(all.slice(0, -1).some((r) => r.finished), false);
    assert.equal(engine.nextQuestion(id), null);
    const t = engine.summary(id).today;
    assert.equal(t.remaining, 0);
    assert.equal(t.completed, true);
    assert.equal(t.answered, questions.length);
  }
});

test('3b. once all questions are done, newly added questions become playable', () => {
  const store = new Map();
  const now = clock();
  const a = setup({ store, now });
  playDay(a.engine, 'hamdan', a.key, { count: Infinity });
  assert.equal(a.engine.nextQuestion('hamdan'), null);
  now.addDays(1);
  assert.equal(a.engine.nextQuestion('hamdan'), null, 'still waiting the next day');
  assert.equal(a.engine.summary('hamdan').today.completed, true);
  // An app update ships new questions.
  const questions = [...a.questions];
  for (let i = 1; i <= 3; i++) questions.push({ id: `football_new_${i}`, category: 'football', difficulty: 'easy', question: `New ${i}?`, options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', explanation: 'A' });
  const b = setup({ store, now, questions });
  assert.equal(b.engine.summary('hamdan').today.remaining, 3);
  const served = [];
  let n;
  while ((n = b.engine.nextQuestion('hamdan'))) { served.push(n.question.id); b.engine.answerStandard('hamdan', n.question.id, 'A'); }
  assert.deepEqual(served.sort(), ['football_new_1', 'football_new_2', 'football_new_3']);
});

test('4. a correct standard answer earns exactly 1 standard Aura Point', () => {
  const { engine, key } = setup();
  const q = engine.nextQuestion('hamdan').question;
  const r = engine.answerStandard('hamdan', q.id, key[q.id]);
  assert.equal(r.correct, true);
  assert.equal(r.points, 1);
  assert.equal(engine.summary('hamdan').standardPoints, 1);
});

test('5. an incorrect answer earns zero and reveals the answer + explanation', () => {
  const { engine, key } = setup();
  const q = engine.nextQuestion('hamdan').question;
  const r = engine.answerStandard('hamdan', q.id, wrongAnswer(q, key));
  assert.equal(r.correct, false);
  assert.equal(r.points, 0);
  assert.equal(r.correctAnswer, key[q.id]);
  assert.ok(r.explanation.length > 0);
  assert.equal(engine.summary('hamdan').totalPoints, 0);
});

test('6. bonus points are tracked separately from standard points', () => {
  const { engine, key } = setup();
  const { question } = engine.startBonus('hamdan', 'golden');
  const r = engine.answerBonus('hamdan', 'golden', key[question.id]);
  assert.equal(r.points, 3);
  const s = engine.summary('hamdan');
  assert.equal(s.standardPoints, 0);
  assert.ok(s.bonusPoints >= 3);
  assert.equal(s.today.answered, 0, 'bonus does not count toward the 20');
  const d = engine.startBonus('hamdan', 'double');
  assert.equal(engine.answerBonus('hamdan', 'double', key[d.question.id]).points, 2);
  // daily bonus limit (3)
  engine.startBonus('hamdan', 'mystery');
  const missions = engine.bonusMissions('hamdan');
  assert.equal(missions.used, 3);
  const champ = missions.missions.find((m) => m.type === 'champion');
  assert.equal(champ.status, 'limit');
  assert.throws(() => engine.startBonus('hamdan', 'champion'), /limit/);
});

test('7. questions cannot be answered twice', () => {
  const { engine, key } = setup();
  const q = engine.nextQuestion('hamdan').question;
  engine.answerStandard('hamdan', q.id, key[q.id]);
  assert.throws(() => engine.answerStandard('hamdan', q.id, key[q.id]), /already/);
  const b = engine.startBonus('hamdan', 'golden');
  engine.answerBonus('hamdan', 'golden', key[b.question.id]);
  assert.throws(() => engine.answerBonus('hamdan', 'golden', key[b.question.id]), /already/);
  assert.throws(() => engine.startBonus('hamdan', 'golden'), /complete/);
});

test('8. daily counter resets at midnight in the configured timezone', () => {
  const now = clock('2026-03-10T22:30:00Z'); // 23:30 in Luxembourg (CET)
  const { engine, key } = setup({ now });
  playDay(engine, 'hamdan', key);
  assert.equal(engine.nextQuestion('hamdan').index, 21);
  now.set('2026-03-10T22:59:00Z'); // 23:59 local -> same day
  assert.equal(engine.summary('hamdan').today.answered, 20);
  now.set('2026-03-10T23:01:00Z'); // 00:01 local -> new day
  const n = engine.nextQuestion('hamdan');
  assert.equal(n.index, 1);
  assert.equal(engine.summary('hamdan').today.answered, 0);
});

test('9. interrupted sessions resume where the player stopped', () => {
  const store = new Map();
  const now = clock();
  const a = setup({ store, now });
  for (let i = 0; i < 7; i++) {
    const q = a.engine.nextQuestion('muhammad').question;
    a.engine.answerStandard('muhammad', q.id, a.key[q.id]);
  }
  const b = setup({ store, now }); // app restarted
  const n = b.engine.nextQuestion('muhammad');
  assert.equal(n.index, 8);
  assert.equal(n.total, a.shared.length);
});

test('10. no repeated questions within a daily session (and bonus avoids them too)', () => {
  const { engine, key } = setup();
  const ids = playDay(engine, 'hamdan', key).length && engine.config && null;
  const seen = new Set();
  const { engine: e2 } = setup();
  let n;
  while (seen.size < 20 && (n = e2.nextQuestion('hamdan'))) { assert.ok(!seen.has(n.question.id)); seen.add(n.question.id); e2.answerStandard('hamdan', n.question.id, n.question.options[0]); }
  assert.equal(seen.size, 20);
  const b = e2.startBonus('hamdan', 'golden');
  assert.ok(!seen.has(b.question.id));
  // categories are spread out
  void ids;
});

test('10b. presentation model never exposes the correct answer', () => {
  const { engine } = setup();
  const q = engine.nextQuestion('hamdan').question;
  assert.equal(q.correctAnswer, undefined);
  assert.equal(q.explanation, undefined);
  assert.equal(q.options.length, 4);
});

test('11. Aura Level calculations', () => {
  const levels = loadConfig().levels;
  assert.equal(levelInfo(0, levels).level, 1);
  assert.equal(levelInfo(9, levels).level, 1);
  assert.equal(levelInfo(10, levels).level, 2);
  assert.equal(levelInfo(10, levels).title, 'Elemental Apprentice');
  assert.equal(levelInfo(100, levels).title, 'Aura Hero');
  assert.equal(levelInfo(750, levels).level, 10);
  const mid = levelInfo(30, levels);
  assert.equal(mid.level, 3);
  assert.equal(mid.pointsToNext, 20);
  assert.equal(mid.progress, 0.2);
  assert.equal(levelInfo(5400, levels).title, 'Aura Legend');
  assert.equal(levelInfo(5400 + 1400, levels).level, 23);
});

test('12. characters evolve with Aura Level', () => {
  const c = loadConfig().characters;
  assert.equal(stageForLevel(1, c).id, 'rookie');
  assert.equal(stageForLevel(4, c).id, 'apprentice');
  assert.equal(stageForLevel(8, c).id, 'guardian');
  assert.equal(stageForLevel(25, c).id, 'legend');
  const rookie = characterFor('lightning-warrior', 1, c);
  const hero = characterFor('lightning-warrior', 9, c);
  assert.equal(rookie.name, 'Spark Scout');
  assert.equal(hero.name, 'Storm Guardian');
  assert.ok(hero.accessories.length > rookie.accessories.length);
});

test('12b. level-up and evolution events fire during play', () => {
  const { engine, key } = setup();
  const results = playDay(engine, 'hamdan', key); // 20 points -> level 2
  const events = results.flatMap((r) => r.events);
  assert.ok(events.some((e) => e.type === 'levelUp' && e.level === 2));
  assert.ok(events.some((e) => e.type === 'achievement' && e.id === 'first-harvest'));
});

test('13. worlds unlock through progression', () => {
  const w = loadConfig().worlds;
  assert.deepEqual(unlockedWorldIds({ level: 1, totalPoints: 0 }, w), ['emerald-valley']);
  assert.ok(unlockedWorldIds({ level: 3, totalPoints: 25 }, w).includes('crystal-forest'));
  assert.equal(unlockedWorldIds({ level: 18, totalPoints: 3600 }, w).length, 8);
});

test('14. achievements unlock once with rewards', () => {
  const { engine, key } = setup();
  playDay(engine, 'hamdan', key);
  const unlocked = engine.achievements('hamdan').filter((a) => a.unlocked).map((a) => a.id);
  for (const id of ['first-harvest', 'curious-mind', 'perfect-farmer', 'combo-five']) assert.ok(unlocked.includes(id), id);
  const s = engine.summary('hamdan');
  assert.equal(s.standardPoints, 20);
  assert.ok(s.bonusPoints > 0, 'achievement + streak rewards count as bonus points');
});

test('15. day streaks: consecutive days grow, a grace day is forgiven, long gaps restart gently', () => {
  const now = clock();
  const { engine, key } = setup({ now });
  const one = () => { const q = engine.nextQuestion('hamdan').question; engine.answerStandard('hamdan', q.id, key[q.id]); };
  one(); now.addDays(1); one(); now.addDays(1); one();
  assert.equal(engine.summary('hamdan').dayStreak, 3);
  assert.ok(engine.achievements('hamdan').find((a) => a.id === 'three-day-streak').unlocked);
  now.addDays(2); one(); // missed one day -> grace
  assert.equal(engine.summary('hamdan').dayStreak, 4);
  now.addDays(5); one();
  assert.equal(engine.summary('hamdan').dayStreak, 1);
  assert.equal(engine.summary('hamdan').longestStreak, 4);
});

test('15b. answer streak of 5 unlocks the streak challenge', () => {
  const { engine, key } = setup();
  for (let i = 0; i < 5; i++) { const q = engine.nextQuestion('hamdan').question; engine.answerStandard('hamdan', q.id, key[q.id]); }
  const streak = engine.bonusMissions('hamdan').missions.find((m) => m.type === 'streak');
  assert.equal(streak.status, 'available');
  assert.equal(engine.bonusMissions('muhammad').missions.find((m) => m.type === 'streak').status, 'locked');
});

test('16. configuration validation reports clear errors', () => {
  const config = loadConfig();
  const questions = loadQuestions(config.categories);
  assert.deepEqual(validateContent(config, questions).errors, []);
  const bad = structuredClone(config);
  bad.players.players.push({ id: 'hamdan', name: 'Copy', characterFamily: 'unknown-family' });
  bad.levels.levels[3].minPoints = 5;
  bad.bonuses.types[0].reward = 0;
  bad.achievements.achievements[0].condition.type = 'nope';
  const badQ = [...questions, { ...questions[0] }, { ...questions[1], id: 'x_1', category: 'nowhere', correctAnswer: 'Not an option' }];
  const { errors } = validateContent(bad, badQ);
  const text = errors.join('\n');
  for (const frag of ['duplicate id "hamdan"', 'unknown characterFamily', 'threshold', 'reward must be', 'unknown condition', 'duplicate id "football_001"', 'unknown category "nowhere"', 'not one of the options']) {
    assert.ok(text.includes(frag), `expected error containing: ${frag}\n${text}`);
  }
});

test('17. a new category can be added purely through data', () => {
  const config = loadConfig();
  config.categories.categories.push({ id: 'science', name: 'Science', description: 'Science', icon: '🔬', color: '#16A085', enabled: true, questionSource: null });
  config.game.categoryDistribution.science = 4;
  const questions = loadQuestions(config.categories);
  for (let i = 1; i <= 10; i++) questions.push({ id: `science_${i}`, category: 'science', difficulty: 'easy', question: `Science ${i}?`, options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', explanation: 'A' });
  assert.deepEqual(validateContent(config, questions).errors, []);
  const { engine } = setup({ config, questions });
  const cats = [];
  let n;
  while (cats.length < 20 && (n = engine.nextQuestion('hamdan'))) { cats.push(n.question.category); engine.answerStandard('hamdan', n.question.id, 'A'); }
  assert.equal(cats.length, 20);
  assert.ok(cats.filter((c) => c === 'science').length >= 3);
});

test('17b. short categories redistribute so every question is still served', () => {
  const config = loadConfig();
  const questions = loadQuestions(config.categories).filter((q) => q.category !== 'football' || q.id <= 'football_002');
  const { engine } = setup({ config, questions });
  let count = 0; let n;
  while ((n = engine.nextQuestion('hamdan'))) { count++; engine.answerStandard('hamdan', n.question.id, n.question.options[0]); }
  assert.equal(count, questions.filter((q) => !q.players).length);
});

test('18. a new player can be added through configuration', () => {
  const config = loadConfig();
  config.players.players.push({ id: 'sara', name: 'Sara', characterFamily: 'crystal-knight', active: true });
  const { engine, key } = setup({ config });
  assert.equal(engine.players().length, 4);
  const q = engine.nextQuestion('sara').question;
  engine.answerStandard('sara', q.id, key[q.id]);
  assert.equal(engine.summary('sara').totalPoints >= 1, true);
  assert.equal(engine.summary('sara').character.family, 'crystal-knight');
  assert.equal(engine.leaderboard().rows.length, 4);
});

test('19. a new character can be added through configuration', () => {
  const config = loadConfig();
  config.characters.families.push({ id: 'storm-dragon', name: 'Storm Dragons', element: 'storm', emblem: 'dragon', description: 'x', colors: { primary: '#123456', secondary: '#000000', accent: '#ffffff', aura: '#00ffff' } });
  config.characters.characters.push({ id: 'storm-dragon-rookie', name: 'Storm Hatchling', family: 'storm-dragon', stage: 'rookie', minLevel: 1, image: 'svg:warrior', unlockRequirements: { minLevel: 1 } });
  config.players.players[0].characterFamily = 'storm-dragon';
  assert.deepEqual(validateContent(config, loadQuestions(config.categories)).errors, []);
  const { engine } = setup({ config });
  assert.equal(engine.summary('hamdan').character.name, 'Storm Hatchling');
  // stage without an explicit character falls back to a generated one
  assert.equal(characterFor('storm-dragon', 8, config.characters).stage, 'guardian');
});

test('20. progress persists after an application restart', () => {
  const store = new Map();
  const now = clock();
  const a = setup({ store, now });
  playDay(a.engine, 'hamdan', a.key);
  const b0 = a.engine.startBonus('muhammad', 'double');
  a.engine.answerBonus('muhammad', 'double', a.key[b0.question.id]);
  const before = { h: a.engine.summary('hamdan'), m: a.engine.summary('muhammad') };
  const b = setup({ store, now });
  assert.deepEqual(b.engine.summary('hamdan'), before.h);
  assert.deepEqual(b.engine.summary('muhammad'), before.m);
  assert.equal(b.engine.nextQuestion('hamdan').index, 21, 'restart resumes after the questions already answered');
  assert.throws(() => b.engine.answerBonus('muhammad', 'double', 'x'), /already/);
});

test('20b. saved data is versioned and migrated', () => {
  const store = new Map();
  const repo = createRepository(createMemoryAdapter(store));
  store.set('aura-farmers:player:hamdan', JSON.stringify({ playerId: 'hamdan', characterFamily: 'lightning-warrior', standardPoints: 42 }));
  const p = repo.loadProfile({ id: 'hamdan', characterFamily: 'lightning-warrior' });
  assert.equal(p.schemaVersion, 1);
  assert.equal(p.standardPoints, 42);
  assert.ok(p.totals && p.dayStreak);
  assert.throws(() => migrateProfile({ schemaVersion: 0 }, {}), /No migration/);
});

test('leaderboard is friendly and shows the leader', () => {
  const { engine, key } = setup();
  assert.equal(engine.leaderboard().headline, 'What an amazing learning adventure!');
  const q = engine.nextQuestion('muhammad').question;
  engine.answerStandard('muhammad', q.id, key[q.id]);
  const lb = engine.leaderboard();
  assert.equal(lb.rows[0].id, 'muhammad');
  assert.equal(lb.headline, 'Muhammad is becoming an Aura Legend!');
  assert.equal(lb.rows[1].cheer, 'Hamdan is powering up!');
});

test('daily selection balances categories, difficulty rises, no 3 in a row', () => {
  const { engine } = setup();
  const ids = [];
  let n;
  while (ids.length < 20 && (n = engine.nextQuestion('hamdan'))) { ids.push(n.question); engine.answerStandard('hamdan', n.question.id, n.question.options[0]); }
  const byCat = {};
  ids.forEach((q) => (byCat[q.category] = (byCat[q.category] || 0) + 1));
  assert.deepEqual(byCat, { football: 4, countries: 3, flags: 3, languages: 2, flemish: 4, french: 4 });
  for (let i = 2; i < ids.length; i++) assert.ok(!(ids[i].category === ids[i - 1].category && ids[i].category === ids[i - 2].category));
  const rank = { easy: 0, medium: 1, hard: 2 };
  const firstHalf = ids.slice(0, 10).reduce((s, q) => s + rank[q.difficulty], 0);
  const secondHalf = ids.slice(10).reduce((s, q) => s + rank[q.difficulty], 0);
  assert.ok(secondHalf > firstHalf);
});

test('next day prefers questions not seen before', () => {
  const now = clock();
  const { engine } = setup({ now });
  const day1 = new Set(); let n;
  while (day1.size < 20 && (n = engine.nextQuestion('hamdan'))) { day1.add(n.question.id); engine.answerStandard('hamdan', n.question.id, n.question.options[0]); }
  now.addDays(1);
  const day2 = [];
  while (day2.length < 20 && (n = engine.nextQuestion('hamdan'))) { day2.push(n.question.id); engine.answerStandard('hamdan', n.question.id, n.question.options[0]); }
  assert.equal(day2.length, 20);
  assert.equal(day2.filter((id) => day1.has(id)).length, 0);
});

test('Uzair is a third independent player with his own warrior', () => {
  const { engine, key } = setup();
  assert.deepEqual(engine.players().map((p) => p.id), ['hamdan', 'muhammad', 'uzair']);
  assert.equal(engine.summary('uzair').character.family, 'dragon-guardian');
  const q = engine.nextQuestion('uzair').question;
  engine.answerStandard('uzair', q.id, key[q.id]);
  assert.equal(engine.summary('uzair').standardPoints, 1);
  assert.equal(engine.summary('hamdan').totalPoints, 0);
  assert.equal(engine.leaderboard().rows.length, 3);
  assert.equal(engine.leaderboard().headline, 'Uzair is becoming an Aura Legend!');
});

test('three-way tie uses the "all warriors" message', () => {
  const { engine, key } = setup();
  for (const id of ['hamdan', 'muhammad', 'uzair']) { const q = engine.nextQuestion(id).question; engine.answerStandard(id, q.id, key[q.id]); }
  assert.equal(engine.leaderboard().headline, 'All warriors are getting stronger!');
});

test('Aura Boosters: Hamdan\'s personal questions are worth 100 Aura and only he gets them', () => {
  const { engine, key, questions } = setup();
  const personal = questions.filter((q) => q.players?.includes('hamdan'));
  assert.ok(personal.length >= 30);
  // Never in the normal quest or bonus missions, for anyone.
  for (const id of ['hamdan', 'muhammad']) {
    const served = playDay(engine, id, key, { count: Infinity }).length;
    assert.equal(served, questions.length - personal.length);
  }
  assert.equal(engine.boosters('muhammad').total, 0);
  assert.equal(engine.nextBooster('muhammad'), null);
  const b = engine.boosters('hamdan');
  assert.deepEqual([b.total, b.remaining, b.reward, b.enabled], [personal.length, personal.length, 100, true]);
  const before = engine.summary('hamdan').totalPoints;
  const n = engine.nextBooster('hamdan');
  assert.equal(n.index, 1);
  assert.equal(n.question.difficulty, 'easy', 'auto difficulty starts with the easiest boosters');
  assert.equal(n.question.correctAnswer, undefined);
  const r = engine.answerBooster('hamdan', n.question.id, key[n.question.id]);
  assert.equal(r.points, 100);
  assert.ok(engine.summary('hamdan').totalPoints >= before + 100);
  assert.throws(() => engine.answerBooster('hamdan', n.question.id, key[n.question.id]), /already/);
  assert.throws(() => engine.answerBooster('muhammad', n.question.id, key[n.question.id]), /not available/);
  // A wrong answer scores 0 and shows the worked solution; each booster is played once.
  const w = engine.nextBooster('hamdan');
  const wr = engine.answerBooster('hamdan', w.question.id, wrongAnswer(w.question, key));
  assert.equal(wr.points, 0);
  assert.ok(wr.explanation.length > 20);
  let next; let count = 2;
  while ((next = engine.nextBooster('hamdan'))) { count++; const res = engine.answerBooster('hamdan', next.question.id, key[next.question.id]); assert.equal(res.finished, !engine.nextBooster('hamdan')); }
  assert.equal(count, personal.length);
  assert.equal(engine.boosters('hamdan').remaining, 0);
});

test('worksheet answers in the booster bank are correct', () => {
  const { questions } = setup();
  const byStart = (s) => questions.find((q) => q.question.startsWith(s));
  assert.equal(byStart('Een bloemenzaak').correctAnswer, '300 euro');
  assert.equal(byStart('Een tuincentrum heeft 245').correctAnswer, '98 plantjes');
  assert.equal(byStart('Jente heeft 300 postzegels met dieren erop. Dat is 3/7').correctAnswer, '210 postzegels');
  assert.equal(byStart('Jente heeft 300 postzegels met dieren en 210').correctAnswer, 'Ja · samen 2910 postzegels');
});

test('per-player settings: difficulty, round size, categories, booster reward', () => {
  const store = new Map();
  const a = setup({ store });
  assert.equal(a.engine.playerPrefs('hamdan').difficulty, 'auto');
  a.engine.savePlayerPrefs('muhammad', { difficulty: 'hard', questionsPerRound: 10, categories: ['football', 'flags'] });
  a.engine.savePlayerPrefs('hamdan', { boosterReward: 150, difficulty: 'easy' });
  const b = setup({ store }); // settings survive a restart
  assert.equal(b.engine.playerPrefs('muhammad').difficulty, 'hard');
  const first = playDay(b.engine, 'muhammad', b.key, { count: 10 });
  assert.equal(first.length, 10);
  const s = b.engine.summary('muhammad').today;
  assert.equal(s.goal, 10);
  assert.equal(s.goalReached, true);
  const served = [];
  let n;
  while ((n = b.engine.nextQuestion('muhammad'))) { served.push(n.question); b.engine.answerStandard('muhammad', n.question.id, n.question.options[0]); }
  assert.ok(served.every((q) => q.category === 'football' || q.category === 'flags'));
  // hard preset -> first round has more hard than easy questions
  const c = setup();
  c.engine.savePlayerPrefs('uzair', { difficulty: 'hard' });
  const hard = []; while (hard.length < 20 && (n = c.engine.nextQuestion('uzair'))) { hard.push(n.question.difficulty); c.engine.answerStandard('uzair', n.question.id, n.question.options[0]); }
  assert.ok(hard.filter((d) => d === 'hard').length > hard.filter((d) => d === 'easy').length);
  // booster reward + order follow Hamdan's settings
  const bn = b.engine.nextBooster('hamdan');
  assert.equal(bn.reward, 150);
  assert.equal(b.engine.answerBooster('hamdan', bn.question.id, b.key[bn.question.id]).points, 150);
  b.engine.savePlayerPrefs('hamdan', { boostersEnabled: false });
  assert.equal(b.engine.nextBooster('hamdan'), null);
  assert.equal(b.engine.resetPlayerPrefs('hamdan').boosterReward, 100);
  // invalid values fall back to defaults; validation catches bad config
  b.engine.savePlayerPrefs('uzair', { difficulty: 'impossible', questionsPerRound: -1 });
  assert.equal(b.engine.playerPrefs('uzair').difficulty, 'auto');
  assert.equal(b.engine.playerPrefs('uzair').questionsPerRound, 20);
  const bad = structuredClone(b.config);
  bad.players.players[0].customization.difficulty = 'impossible';
  const qs = [...b.questions, { ...b.questions.find((q) => q.players), id: 'mathematics_x', players: ['nobody'] }];
  const text = validateContent(bad, qs).errors.join('\n');
  assert.ok(text.includes('difficulty must be one of'));
  assert.ok(text.includes('unknown player "nobody"'));
});
