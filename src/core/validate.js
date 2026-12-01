// Startup validation of all configuration + question data. Returns readable errors.
import { CONDITIONS } from './achievements.js';
import { QUESTION_TYPES } from './questionBank.js';
import { DIFFICULTIES } from './util.js';

export const KNOWN_ACCESSORIES = ['headband', 'staff', 'element-spark', 'chest-armor', 'bracers', 'helmet', 'shoulder-armor', 'cape', 'sword',
  'element-orbs', 'shield', 'aura-ring', 'crest-helmet', 'wings', 'great-sword', 'energy-trails', 'crown', 'halo'];
export const KNOWN_SCENES = ['valley', 'crystal-forest', 'ice-mountains', 'volcano', 'arena', 'ruins', 'shadow', 'kingdom'];
export const KNOWN_EMBLEMS = ['flame', 'snowflake', 'bolt', 'mountain', 'moon', 'diamond', 'dragon'];
const KNOWN_ASSET_PREFIXES = ['svg:'];

function dupes(list, label, errors) {
  const seen = new Set();
  for (const item of list) {
    if (!item || !item.id) { errors.push(`${label}: an entry is missing "id"`); continue; }
    if (seen.has(item.id)) errors.push(`${label}: duplicate id "${item.id}"`);
    seen.add(item.id);
  }
}

function required(obj, fields, label, errors) {
  for (const f of fields) if (obj[f] === undefined || obj[f] === null || obj[f] === '') errors.push(`${label}: missing field "${f}"`);
}

export function validateContent(config, questions) {
  const errors = [];
  const warnings = [];
  const { game, players, categories, characters, levels, bonuses, achievements, worlds } = config;

  // Game
  required(game, ['gameName', 'questionsPerRound', 'defaultQuestionWeight', 'timezone'], 'game.config', errors);
  if (!(game.questionsPerRound > 0)) errors.push('game.config: questionsPerRound must be > 0');
  if (game.defaultQuestionWeight !== 1) warnings.push('game.config: defaultQuestionWeight is not 1 (standard questions are meant to be worth 1 point)');
  for (const t of game.difficultyDistribution || []) {
    const s = (t.easy || 0) + (t.medium || 0) + (t.hard || 0);
    if (Math.abs(s - 1) > 0.01) errors.push(`game.config: difficultyDistribution for minLevel ${t.minLevel} must add up to 1 (got ${s})`);
  }

  // Categories
  dupes(categories.categories, 'categories.config', errors);
  const catIds = new Set(categories.categories.map((c) => c.id));
  categories.categories.forEach((c) => required(c, ['id', 'name', 'icon', 'color'], `category "${c.id}"`, errors));
  for (const id of Object.keys(game.categoryDistribution || {})) if (!catIds.has(id)) errors.push(`game.config: categoryDistribution references unknown category "${id}"`);

  // Questions
  dupes(questions, 'questions', errors);
  const counts = {};
  for (const q of questions) {
    const label = `question "${q.id}"`;
    required(q, ['id', 'category', 'difficulty', 'question'], label, errors);
    if (!catIds.has(q.category)) errors.push(`${label}: unknown category "${q.category}"`);
    if (!DIFFICULTIES.includes(q.difficulty)) errors.push(`${label}: invalid difficulty "${q.difficulty}"`);
    const type = q.type || 'multiple-choice';
    if (!QUESTION_TYPES[type]) errors.push(`${label}: unsupported type "${type}"`);
    if (type === 'multiple-choice') {
      if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${label}: needs at least 2 options`);
      else {
        if (!q.options.includes(q.correctAnswer)) errors.push(`${label}: correctAnswer "${q.correctAnswer}" is not one of the options`);
        if (new Set(q.options).size !== q.options.length) errors.push(`${label}: duplicate options`);
        if (q.options.length !== (game.optionsPerQuestion || 4)) warnings.push(`${label}: has ${q.options.length} options`);
      }
    }
    if (q.active !== false) counts[q.category] = (counts[q.category] || 0) + 1;
  }
  const playable = categories.categories.filter((c) => c.enabled !== false).reduce((s, c) => s + (counts[c.id] || 0), 0);
  if (playable < 1) errors.push('questions: no active questions in enabled categories');
  for (const c of categories.categories) if (c.enabled !== false && !counts[c.id]) warnings.push(`category "${c.id}" is enabled but has no questions`);

  // Players
  dupes(players.players, 'players.config', errors);
  const famIds = new Set(characters.families.map((f) => f.id));
  players.players.forEach((p) => {
    required(p, ['id', 'name', 'characterFamily'], `player "${p.id}"`, errors);
    if (!famIds.has(p.characterFamily)) errors.push(`player "${p.id}": unknown characterFamily "${p.characterFamily}"`);
  });
  if (!players.players.some((p) => p.active !== false)) errors.push('players.config: no active players');
  const playerIds = new Set(players.players.map((p) => p.id));
  const presetNames = ['auto', ...Object.keys(game.difficultyPresets || {})];
  for (const [name, t] of Object.entries(game.difficultyPresets || {})) {
    const s = (t.easy || 0) + (t.medium || 0) + (t.hard || 0);
    if (Math.abs(s - 1) > 0.01) errors.push(`game.config: difficultyPresets.${name} must add up to 1 (got ${s})`);
  }
  players.players.forEach((p) => {
    const c = p.customization;
    if (!c) return;
    const label = `player "${p.id}" customization`;
    if (c.difficulty !== undefined && !presetNames.includes(c.difficulty)) errors.push(`${label}: difficulty must be one of ${presetNames.join(', ')} (got "${c.difficulty}")`);
    if (c.questionsPerRound !== undefined && !(c.questionsPerRound > 0)) errors.push(`${label}: questionsPerRound must be > 0`);
    if (c.boosterReward !== undefined && !(c.boosterReward >= 0)) errors.push(`${label}: boosterReward must be >= 0`);
    if (Array.isArray(c.categories)) c.categories.forEach((id) => { if (!catIds.has(id)) errors.push(`${label}: unknown category "${id}"`); });
  });
  for (const q of questions) {
    if (q.players !== undefined && q.players !== null) {
      if (!Array.isArray(q.players)) errors.push(`question "${q.id}": players must be a list of player ids`);
      else q.players.forEach((id) => { if (!playerIds.has(id)) errors.push(`question "${q.id}": unknown player "${id}"`); });
    }
  }

  // Levels
  const lv = levels.levels;
  if (!lv.length || lv[0].minPoints !== 0) errors.push('levels.config: first level must start at 0 points');
  for (let i = 1; i < lv.length; i++) {
    if (lv[i].minPoints <= lv[i - 1].minPoints) errors.push(`levels.config: level ${lv[i].level} threshold must be higher than level ${lv[i - 1].level}`);
    if (lv[i].level !== lv[i - 1].level + 1) errors.push(`levels.config: level numbers must be consecutive (after ${lv[i - 1].level})`);
  }
  lv.forEach((l) => required(l, ['level', 'title'], `level ${l.level}`, errors));

  // Characters
  dupes(characters.evolutionStages, 'evolutionStages', errors);
  dupes(characters.families, 'character families', errors);
  dupes(characters.characters, 'characters', errors);
  const stageIds = new Set(characters.evolutionStages.map((s) => s.id));
  if (!characters.evolutionStages.some((s) => s.minLevel <= 1)) errors.push('characters.config: an evolution stage must start at level 1');
  characters.families.forEach((f) => {
    required(f, ['id', 'name', 'colors', 'emblem'], `family "${f.id}"`, errors);
    if (f.emblem && !KNOWN_EMBLEMS.includes(f.emblem)) warnings.push(`family "${f.id}": unknown emblem "${f.emblem}" (a generic one is drawn)`);
  });
  const checkAccessories = (list, label) => (list || []).forEach((a) => { if (!KNOWN_ACCESSORIES.includes(a)) warnings.push(`${label}: unknown accessory "${a}" will not be drawn`); });
  characters.evolutionStages.forEach((s) => checkAccessories(s.defaultAccessories, `stage "${s.id}"`));
  characters.characters.forEach((c) => {
    const label = `character "${c.id}"`;
    required(c, ['id', 'name', 'family', 'stage'], label, errors);
    if (!famIds.has(c.family)) errors.push(`${label}: unknown family "${c.family}"`);
    if (!stageIds.has(c.stage)) errors.push(`${label}: unknown evolution stage "${c.stage}"`);
    if (c.image && !KNOWN_ASSET_PREFIXES.some((p) => c.image.startsWith(p))) errors.push(`${label}: missing character asset "${c.image}"`);
    checkAccessories(c.accessories, label);
  });

  // Bonuses
  dupes(bonuses.types, 'bonus types', errors);
  for (const t of bonuses.types) {
    if (t.rewardOptions) { if (!t.rewardOptions.length || t.rewardOptions.some((r) => !(r > 0))) errors.push(`bonus "${t.id}": rewardOptions must be positive numbers`); }
    else if (!(t.reward > 0)) errors.push(`bonus "${t.id}": reward must be a positive number`);
    if (!['daily', 'streak', 'category-rotation'].includes(t.availability)) errors.push(`bonus "${t.id}": unknown availability "${t.availability}"`);
    (t.challenges || []).forEach((c) => { if (!catIds.has(c.category)) errors.push(`bonus "${t.id}": challenge "${c.id}" references unknown category "${c.category}"`); });
  }
  if (!(bonuses.dailyBonusLimit >= 0)) errors.push('bonuses.config: dailyBonusLimit must be >= 0');
  (bonuses.dailySpecials || []).forEach((s) => {
    if (!catIds.has(s.category)) errors.push(`daily special "${s.id}": unknown category "${s.category}"`);
    if (!(s.reward > 0) || !(s.target > 0)) errors.push(`daily special "${s.id}": reward and target must be positive`);
  });

  // Achievements
  dupes(achievements.achievements, 'achievements', errors);
  const worldIds = new Set(worlds.worlds.map((w) => w.id));
  achievements.achievements.forEach((a) => {
    const label = `achievement "${a.id}"`;
    required(a, ['id', 'name', 'icon', 'condition'], label, errors);
    if (a.condition && !CONDITIONS[a.condition.type]) errors.push(`${label}: unknown condition type "${a.condition.type}"`);
    if (a.condition?.category && !catIds.has(a.condition.category)) errors.push(`${label}: unknown category "${a.condition.category}"`);
    (a.condition?.categories || []).forEach((c) => { if (!catIds.has(c)) errors.push(`${label}: unknown category "${c}"`); });
    if (a.condition?.world && !worldIds.has(a.condition.world)) errors.push(`${label}: unknown world "${a.condition.world}"`);
  });

  // Worlds
  dupes(worlds.worlds, 'worlds', errors);
  worlds.worlds.forEach((w) => {
    required(w, ['id', 'name', 'unlock', 'scene', 'palette'], `world "${w.id}"`, errors);
    if (w.scene && !KNOWN_SCENES.includes(w.scene)) warnings.push(`world "${w.id}": unknown scene "${w.scene}" (generic landscape drawn)`);
    (w.associatedCharacters || []).forEach((f) => { if (!famIds.has(f)) errors.push(`world "${w.id}": unknown character family "${f}"`); });
  });
  if (!worlds.worlds.some((w) => (w.unlock?.minLevel ?? 1) <= 1)) errors.push('worlds.config: at least one world must be unlocked at level 1');

  return { errors, warnings };
}

export function assertValidContent(config, questions) {
  const result = validateContent(config, questions);
  if (result.errors.length) {
    const err = new Error(`Invalid game configuration:\n- ${result.errors.join('\n- ')}`);
    err.validation = result;
    throw err;
  }
  return result;
}
