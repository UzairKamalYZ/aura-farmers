// Game engine: the single entry point the UI uses. Combines player, quiz, scoring,
// aura, character, world, bonus, achievement and statistics engines.
import { dayKey, dayDiff } from './dates.js';
import { createRng, fill } from './util.js';
import { levelInfo } from './levels.js';
import { characterFor, stageForLevel, evolutionPath, unlockedCharacterIds, familyById } from './characters.js';
import { worldStates, unlockedWorldIds, currentWorld } from './worlds.js';
import { createQuestionBank } from './questionBank.js';
import { selectDailyQuestions, selectBonusQuestion } from './selection.js';
import { bonusMissions, bonusTypeById, championFor, dailySpecialFor, limitUsed, specialProgress } from './bonus.js';
import { listAchievements, newlyEarned } from './achievements.js';
import { computeStats } from './stats.js';
import { addDays } from './dates.js';

export const DEFAULT_SETTINGS = { sound: true, music: false, speech: true, animations: 'full' };

export function createGameEngine({ config, questions, repository, now = () => new Date() }) {
  const { game } = config;
  const bank = createQuestionBank(questions, config.categories);
  const categoriesById = Object.fromEntries(config.categories.categories.map((c) => [c.id, c]));
  const cache = new Map();

  const today = () => dayKey(now(), game.timezone);
  const players = () => config.players.players.filter((p) => p.active !== false);
  const player = (id) => {
    const p = config.players.players.find((x) => x.id === id);
    if (!p) throw new Error(`Unknown player: ${id}`);
    return p;
  };

  function profile(id) {
    if (!cache.has(id)) {
      const p = repository.loadProfile(player(id));
      // Config may assign a new family later; keep the profile's choice unless missing.
      if (!p.characterFamily) p.characterFamily = player(id).characterFamily;
      cache.set(id, p);
    }
    return cache.get(id);
  }
  const save = (p) => repository.saveProfile(p);

  const totalPoints = (p) => p.standardPoints + p.bonusPoints;
  const ctxFor = (p) => {
    const info = levelInfo(totalPoints(p), config.levels);
    const ctx = { level: info.level, totalPoints: totalPoints(p), achievements: p.achievements };
    return { info, ctx: { ...ctx, unlockedWorlds: unlockedWorldIds(ctx, config.worlds), today: today() } };
  };

  function dayState(p, day = today()) {
    if (!p.days[day]) p.days[day] = { questionIds: [], answers: {}, bonus: {}, standardPoints: 0, bonusPoints: 0, correct: 0, incorrect: 0, streakUnlocks: 0, specialDone: false, completed: false };
    return p.days[day];
  }

  function pruneDays(p) {
    const keep = game.historyDaysKept || 60;
    const cutoff = addDays(today(), -keep);
    for (const d of Object.keys(p.days)) if (d < cutoff) delete p.days[d];
  }

  // ---- Per-player customisation -------------------------------------------------------
  // Order of precedence: Settings screen (saved per player) > players.config.json
  // "customization" > game defaults. Unknown values fall back to the defaults.
  const DIFFICULTIES = ['auto', ...Object.keys(game.difficultyPresets || {})];
  const prefsCache = new Map();
  function prefs(id) {
    if (!prefsCache.has(id)) {
      const base = {
        difficulty: 'auto', questionsPerRound: game.questionsPerRound || 20, categories: null,
        boostersEnabled: true, boosterReward: game.boosters?.defaultReward ?? 100,
      };
      const merged = { ...base, ...(player(id).customization || {}), ...repository.loadPlayerPrefs(id) };
      if (!DIFFICULTIES.includes(merged.difficulty)) merged.difficulty = 'auto';
      if (!(merged.questionsPerRound > 0)) merged.questionsPerRound = base.questionsPerRound;
      if (!(merged.boosterReward >= 0)) merged.boosterReward = base.boosterReward;
      if (!Array.isArray(merged.categories) || !merged.categories.length) merged.categories = null;
      prefsCache.set(id, merged);
    }
    return prefsCache.get(id);
  }
  const allowsCategory = (id, cat) => { const c = prefs(id).categories; return !c || c.includes(cat); };

  // There is no daily cap: questions are served in rounds of `questionsPerRound`, and a new
  // round is drawn as soon as the last one is answered. Each question is played once per
  // player; when every question has been answered the quest waits for new content.
  // Rounds are stored, so restarting the app or switching players never re-rolls them.
  const roundSize = (id) => prefs(id).questionsPerRound;

  function pending(d) {
    return d.questionIds.filter((q) => !d.answers[q]);
  }

  function unseenIds(p, d) {
    const taken = new Set([...Object.keys(p.history), ...d.questionIds, ...Object.values(d.bonus).map((s) => s.questionId)]);
    return bank.playable().filter((m) => !taken.has(m.id) && allowsCategory(p.playerId, m.category)).map((m) => m.id);
  }

  const available = (p, d) => pending(d).length + unseenIds(p, d).length;

  function ensureRound(id) {
    const p = profile(id);
    const day = today();
    const d = dayState(p, day);
    if (pending(d).length) return d;
    const unseen = unseenIds(p, d);
    if (!unseen.length) return d;
    const { info } = ctxFor(p);
    d.rounds = (d.rounds || 0) + 1;
    const exclude = new Set(bank.playable().map((m) => m.id));
    unseen.forEach((q) => exclude.delete(q));
    const difficulty = prefs(id).difficulty;
    d.questionIds.push(...selectDailyQuestions({
      bank, gameConfig: game, level: info.level, history: p.history, exclude: [...exclude],
      seed: `${id}:${day}:${d.rounds}`, count: Math.min(roundSize(id), unseen.length),
      mix: difficulty === 'auto' ? undefined : game.difficultyPresets[difficulty],
    }));
    pruneDays(p);
    save(p);
    return d;
  }

  // ---- Aura Boosters: personal questions worth a big reward ------------------------------
  // Each booster is answered once. Order follows the player's difficulty setting.
  const DIFF_ORDER = { auto: ['easy', 'medium', 'hard'], easy: ['easy', 'medium', 'hard'], medium: ['medium', 'easy', 'hard'], hard: ['hard', 'medium', 'easy'] };
  function boosterQueue(id) {
    const p = profile(id);
    const order = DIFF_ORDER[prefs(id).difficulty] || DIFF_ORDER.auto;
    const rank = (m) => { const i = order.indexOf(m.difficulty); return i === -1 ? order.length : i; };
    return bank.personal(id)
      .map((m, i) => ({ m, i }))
      .sort((a, b) => rank(a.m) - rank(b.m) || a.i - b.i)
      .map(({ m }) => m)
      .filter((m) => !p.history[m.id]);
  }

  function touchDayStreak(p) {
    const day = today();
    const s = p.dayStreak;
    if (s.lastPlayedDay === day) return;
    const gap = s.lastPlayedDay ? dayDiff(s.lastPlayedDay, day) : null;
    s.current = gap !== null && gap <= 1 + (game.dayStreakGraceDays || 0) ? s.current + 1 : 1;
    s.longest = Math.max(s.longest, s.current);
    s.lastPlayedDay = day;
  }

  function recordAnswer(p, qid, correct, isBonus) {
    const m = bank.meta(qid);
    const h = p.history[qid] || { times: 0, correct: 0 };
    p.history[qid] = { times: h.times + 1, correct: h.correct + (correct ? 1 : 0), lastCorrect: correct, lastDay: today() };
    const cs = p.categoryStats[m.category] || { answered: 0, correct: 0 };
    p.categoryStats[m.category] = { answered: cs.answered + 1, correct: cs.correct + (correct ? 1 : 0) };
    p.totals.answered += 1;
    if (correct) p.totals.correct += 1;
    if (isBonus) { p.totals.bonusAnswered += 1; if (correct) p.totals.bonusCorrect += 1; }
    else { p.totals.standardAnswered += 1; if (correct) p.totals.standardCorrect += 1; }
    touchDayStreak(p);
  }

  // After any score change: level-ups, evolutions, new worlds/characters, achievements, daily special.
  function progressEvents(p, before) {
    const events = [];
    const d = dayState(p);
    const special = specialProgress(d, dailySpecialFor(today(), config.bonuses), bank);
    if (special && special.done && !d.specialDone) {
      d.specialDone = true;
      d.bonusPoints += special.reward;
      p.bonusPoints += special.reward;
      p.totals.specialsCompleted += 1;
      events.push({ type: 'special', title: 'DAILY SPECIAL COMPLETE!', message: special.title, points: special.reward });
    }
    for (let guard = 0; guard < 5; guard++) {
      const { ctx } = ctxFor(p);
      const earned = newlyEarned(p, ctx, config.achievements);
      if (!earned.length) break;
      for (const a of earned) {
        p.achievements[a.id] = today();
        const pts = a.reward?.auraPoints || 0;
        p.bonusPoints += pts;
        d.bonusPoints += pts;
        events.push({ type: 'achievement', id: a.id, title: 'ACHIEVEMENT UNLOCKED!', name: a.name, icon: a.icon, message: a.description, points: pts });
      }
    }
    const { info, ctx } = ctxFor(p);
    if (info.level > before.level) {
      const oldStage = stageForLevel(before.level, config.characters);
      const newStage = stageForLevel(info.level, config.characters);
      const evolved = newStage.id !== oldStage.id;
      const character = characterFor(p.characterFamily, info.level, config.characters);
      const newWorlds = ctx.unlockedWorlds.filter((w) => !p.unlockedWorlds.includes(w));
      events.unshift({
        type: evolved ? 'evolved' : 'levelUp',
        title: evolved ? game.messages.evolved : game.messages.levelUp,
        level: info.level, levelTitle: info.title, character,
        worlds: newWorlds.map((w) => config.worlds.worlds.find((x) => x.id === w)),
      });
      p.highestLevel = Math.max(p.highestLevel, info.level);
    }
    p.unlockedWorlds = Array.from(new Set([...p.unlockedWorlds, ...ctx.unlockedWorlds]));
    p.unlockedCharacters = Array.from(new Set([...p.unlockedCharacters, ...unlockedCharacterIds(p.characterFamily, info.level, config.characters)]));
    return events;
  }

  const api = {
    config,
    bank,
    today,
    players,
    player,
    settings: () => repository.loadSettings(DEFAULT_SETTINGS),
    saveSettings: (s) => repository.saveSettings(s),

    summary(id) {
      const p = profile(id);
      const pl = player(id);
      const { info, ctx } = ctxFor(p);
      const d = dayState(p);
      const answered = Object.keys(d.answers).length;
      const left = available(p, d);
      return {
        player: pl,
        level: info,
        totalPoints: totalPoints(p),
        standardPoints: p.standardPoints,
        bonusPoints: p.bonusPoints,
        character: characterFor(p.characterFamily, info.level, config.characters),
        world: currentWorld(ctx, config.worlds),
        dayStreak: p.dayStreak.lastPlayedDay && dayDiff(p.dayStreak.lastPlayedDay, today()) > 1 + (game.dayStreakGraceDays || 0) ? 0 : p.dayStreak.current,
        longestStreak: p.dayStreak.longest,
        answerStreak: p.answerStreak,
        today: {
          total: answered + left, answered, remaining: left,
          correct: d.correct, incorrect: d.incorrect,
          standardPoints: d.standardPoints, bonusPoints: d.bonusPoints,
          goal: roundSize(id), goalReached: d.completed,
          // Every question has been answered: the quest waits for new questions.
          completed: left === 0,
        },
      };
    },

    // Next unanswered standard question (resumes where the player stopped). Returns null
    // only when every question has been answered and new questions are needed.
    nextQuestion(id) {
      const p = profile(id);
      const d = ensureRound(id);
      const idx = d.questionIds.findIndex((q) => !d.answers[q]);
      if (idx === -1) return null;
      const answered = Object.keys(d.answers).length;
      return { index: answered + 1, total: answered + available(p, d), round: d.rounds, question: bank.present(d.questionIds[idx], `${id}:${today()}`) };
    },

    answerStandard(id, questionId, answer) {
      const p = profile(id);
      const d = dayState(p);
      if (!d.questionIds.includes(questionId)) throw new Error('This question is not part of today\'s quest.');
      if (d.answers[questionId]) throw new Error('This question has already been answered.');
      const before = ctxFor(p).info;
      const res = bank.check(questionId, answer);
      const points = res.correct ? game.defaultQuestionWeight : 0;
      d.answers[questionId] = { answer, correct: res.correct, points, at: now().toISOString() };
      d.standardPoints += points;
      p.standardPoints += points;
      if (res.correct) d.correct += 1; else d.incorrect += 1;
      recordAnswer(p, questionId, res.correct, false);

      // Answer streak -> streak challenge unlocks
      p.answerStreak = res.correct ? p.answerStreak + 1 : 0;
      p.bestAnswerStreak = Math.max(p.bestAnswerStreak, p.answerStreak);
      const events = [];
      const streakType = (config.bonuses.types || []).find((t) => t.availability === 'streak' && t.enabled !== false);
      if (config.bonuses.enabled && streakType && res.correct && p.answerStreak > 0 && p.answerStreak % streakType.streakRequired === 0 && d.streakUnlocks < (streakType.maxPerDay ?? 1)) {
        d.streakUnlocks += 1;
        events.push({ type: 'streakUnlocked', title: 'STREAK CHALLENGE UNLOCKED!', message: `${p.answerStreak} correct in a row! A bonus challenge is waiting.` });
      }

      const answeredCount = Object.keys(d.answers).length;
      const finished = available(p, d) === 0; // no questions left at all
      // Daily goal (one full round) still drives the daily achievements.
      if (!d.completed && (answeredCount >= roundSize(id) || finished)) {
        d.completed = true;
        p.totals.dailyCompleted += 1;
        if (answeredCount >= roundSize(id) && d.correct === answeredCount) p.totals.perfectDays += 1;
      }
      events.push(...progressEvents(p, before));
      save(p);
      return {
        correct: res.correct,
        correctAnswer: res.correct ? answer : res.correctAnswer,
        explanation: res.explanation,
        points,
        message: res.correct ? fill(game.messages.correct, { points }) : game.messages.incorrect,
        totalPoints: totalPoints(p),
        todayPoints: d.standardPoints,
        finished,
        events,
      };
    },

    // Effective customisation for a player (see prefs()).
    playerPrefs: (id) => ({ ...prefs(id) }),
    savePlayerPrefs(id, patch) {
      const saved = { ...repository.loadPlayerPrefs(id), ...patch };
      repository.savePlayerPrefs(id, saved);
      prefsCache.delete(id);
      return prefs(id);
    },
    resetPlayerPrefs(id) {
      repository.savePlayerPrefs(id, {});
      prefsCache.delete(id);
      return prefs(id);
    },

    boosters(id) {
      const p = profile(id);
      const all = bank.personal(id);
      const done = all.filter((m) => p.history[m.id]);
      return {
        enabled: prefs(id).boostersEnabled !== false,
        reward: prefs(id).boosterReward,
        total: all.length,
        answered: done.length,
        correct: done.filter((m) => p.history[m.id].correct > 0).length,
        remaining: all.length - done.length,
      };
    },

    nextBooster(id) {
      if (prefs(id).boostersEnabled === false) return null;
      const queue = boosterQueue(id);
      if (!queue.length) return null;
      const total = bank.personal(id).length;
      return { index: total - queue.length + 1, total, reward: prefs(id).boosterReward, question: bank.present(queue[0].id, `${id}:booster`) };
    },

    answerBooster(id, questionId, answer) {
      const p = profile(id);
      if (prefs(id).boostersEnabled === false) throw new Error('Aura Boosters are switched off for this player.');
      const m = bank.personal(id).find((x) => x.id === questionId);
      if (!m) throw new Error('This booster is not available for this player.');
      if (p.history[questionId]) throw new Error('This booster has already been answered.');
      const d = dayState(p);
      const before = ctxFor(p).info;
      const res = bank.check(questionId, answer);
      const points = res.correct ? prefs(id).boosterReward : 0;
      d.bonusPoints += points;
      p.bonusPoints += points;
      if (res.correct) p.totals.bonusByType.booster = (p.totals.bonusByType.booster || 0) + 1;
      recordAnswer(p, questionId, res.correct, true);
      const events = progressEvents(p, before);
      save(p);
      return {
        correct: res.correct,
        correctAnswer: res.correct ? answer : res.correctAnswer,
        explanation: res.explanation,
        points,
        message: res.correct ? fill(game.messages.correct, { points }) : game.messages.incorrect,
        totalPoints: totalPoints(p),
        finished: boosterQueue(id).length === 0,
        events,
      };
    },

    bonusMissions(id) {
      const p = profile(id);
      const d = dayState(p);
      return {
        limit: config.bonuses.dailyBonusLimit ?? game.defaultBonusQuestionLimit,
        used: limitUsed(d, config.bonuses),
        missions: bonusMissions(d, today(), config.bonuses, game, categoriesById),
      };
    },

    dailySpecial(id) {
      const p = profile(id);
      return specialProgress(dayState(p), dailySpecialFor(today(), config.bonuses), bank);
    },

    // Opens a bonus slot (or resumes an opened one). The chosen question is stored, so
    // leaving and coming back never re-rolls it and it can only be answered once.
    startBonus(id, slotId) {
      const p = profile(id);
      const d = dayState(p);
      const mission = bonusMissions(d, today(), config.bonuses, game, categoriesById).find((m) => m.slotId === slotId);
      if (!mission) throw new Error('Bonus mission not found.');
      if (mission.status === 'done') throw new Error('This bonus mission is already complete.');
      if (mission.status === 'locked') throw new Error('This bonus mission is still locked.');
      if (mission.status === 'limit') throw new Error('Daily bonus limit reached. Come back tomorrow!');
      let slot = d.bonus[slotId];
      if (!slot) {
        const type = bonusTypeById(mission.type, config.bonuses);
        const rng = createRng(`${id}:${today()}:${slotId}`);
        const reward = type.rewardOptions ? type.rewardOptions[Math.floor(rng() * type.rewardOptions.length)] : type.reward;
        const used = [...d.questionIds, ...Object.values(d.bonus).map((s) => s.questionId)];
        const qid = selectBonusQuestion({ bank, history: p.history, exclude: used, difficulties: type.difficulties, category: mission.category, seed: `${id}:${today()}:${slotId}:q` })
          || selectBonusQuestion({ bank, history: p.history, exclude: Object.values(d.bonus).map((s) => s.questionId), seed: `${id}:${today()}:${slotId}:any` });
        if (!qid) throw new Error('No bonus questions available right now.');
        slot = { type: mission.type, questionId: qid, reward, answered: false, openedAt: now().toISOString() };
        d.bonus[slotId] = slot;
        save(p);
      }
      return { mission: { ...mission, reward: slot.reward }, question: bank.present(slot.questionId, `${id}:${today()}:bonus`) };
    },

    answerBonus(id, slotId, answer) {
      const p = profile(id);
      const d = dayState(p);
      const slot = d.bonus[slotId];
      if (!slot) throw new Error('Open this bonus mission first.');
      if (slot.answered) throw new Error('This bonus question has already been answered.');
      const before = ctxFor(p).info;
      const res = bank.check(slot.questionId, answer);
      const points = res.correct ? slot.reward : 0;
      Object.assign(slot, { answered: true, answer, correct: res.correct, points, answeredAt: now().toISOString() });
      d.bonusPoints += points;
      p.bonusPoints += points;
      if (res.correct) p.totals.bonusByType[slot.type] = (p.totals.bonusByType[slot.type] || 0) + 1;
      recordAnswer(p, slot.questionId, res.correct, true);
      const events = progressEvents(p, before);
      save(p);
      return {
        correct: res.correct,
        correctAnswer: res.correct ? answer : res.correctAnswer,
        explanation: res.explanation,
        points,
        message: res.correct ? fill(game.messages.correct, { points }) : game.messages.incorrect,
        totalPoints: totalPoints(p),
        events,
      };
    },

    character(id) {
      const p = profile(id);
      const { info } = ctxFor(p);
      return { family: familyById(p.characterFamily, config.characters), current: characterFor(p.characterFamily, info.level, config.characters), path: evolutionPath(p.characterFamily, info.level, config.characters), level: info };
    },

    worlds(id) {
      const p = profile(id);
      const { ctx } = ctxFor(p);
      return { current: currentWorld(ctx, config.worlds), worlds: worldStates(ctx, config.worlds) };
    },

    achievements(id) {
      const p = profile(id);
      const { ctx } = ctxFor(p);
      return listAchievements(p, ctx, config.achievements);
    },

    stats(id) {
      const p = profile(id);
      const { ctx } = ctxFor(p);
      return computeStats(p, { ...ctx, today: today() }, config.categories);
    },

    leaderboard() {
      const rows = players().map((pl) => {
        const s = api.summary(pl.id);
        return { id: pl.id, name: pl.name, themeColor: pl.themeColor, level: s.level.level, title: s.level.title, totalPoints: s.totalPoints, character: s.character,
          todayStandard: s.today.standardPoints, todayBonus: s.today.bonusPoints, dayStreak: s.dayStreak };
      }).sort((a, b) => b.totalPoints - a.totalPoints);
      const msgs = config.themes?.leaderboardMessages || {};
      const top = rows[0]?.totalPoints || 0;
      const leaders = rows.filter((r) => r.totalPoints === top);
      let headline;
      if (top === 0) headline = msgs.start;
      else if (leaders.length > 1) headline = leaders.length === 2 ? msgs.tie : msgs.tieAll || msgs.tie;
      else headline = fill(msgs.leader, { name: leaders[0].name });
      return {
        headline,
        rows: rows.map((r, i) => ({ ...r, rank: i + 1, leading: top > 0 && r.totalPoints === top, cheer: top > 0 && r.totalPoints === top ? fill(msgs.leader, { name: r.name }) : fill(msgs.other, { name: r.name }) })),
      };
    },

    exportData: () => repository.exportAll(players().map((p) => p.id)),
  };
  return api;
}
