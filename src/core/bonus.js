// Bonus engine: which bonus missions exist today and their state. Rules from bonuses.config.json.
import { dayIndex } from './dates.js';

export function dailySpecialFor(day, bonusesConfig) {
  const list = bonusesConfig.dailySpecials || [];
  return list.length ? list[dayIndex(day) % list.length] : null;
}

export function championFor(day, bonusesConfig) {
  const type = (bonusesConfig.types || []).find((t) => t.availability === 'category-rotation' && t.enabled !== false);
  const list = type?.challenges || [];
  return list.length ? list[dayIndex(day) % list.length] : null;
}

export function bonusTypeById(id, bonusesConfig) {
  return (bonusesConfig.types || []).find((t) => t.id === id);
}

export function limitUsed(dayState, bonusesConfig) {
  return Object.values(dayState?.bonus || {}).filter((s) => bonusTypeById(s.type, bonusesConfig)?.countsTowardLimit !== false).length;
}

// Missions for one player and day. Slot ids are stable so a slot can only be played once.
export function bonusMissions(dayState, day, bonusesConfig, gameConfig, categoriesById) {
  if (!bonusesConfig.enabled || gameConfig.bonusQuestionsEnabled === false) return [];
  const limit = bonusesConfig.dailyBonusLimit ?? gameConfig.defaultBonusQuestionLimit ?? 3;
  const used = limitUsed(dayState, bonusesConfig);
  const slots = dayState?.bonus || {};
  const out = [];

  for (const type of bonusesConfig.types || []) {
    if (type.enabled === false) continue;
    const base = { type: type.id, name: type.name, description: type.description, icon: type.icon, color: type.color,
      reward: type.reward ?? null, rewardOptions: type.rewardOptions || null, countsTowardLimit: type.countsTowardLimit !== false };
    const make = (slotId, extra = {}) => {
      const slot = slots[slotId];
      let status = 'available';
      if (slot?.answered) status = 'done';
      else if (slot) status = 'open';
      else if (extra.locked) status = 'locked';
      else if (base.countsTowardLimit && used >= limit) status = 'limit';
      out.push({ ...base, ...extra, slotId, status, result: slot?.answered ? { correct: slot.correct, points: slot.points } : null });
    };

    if (type.availability === 'daily') make(type.id);
    else if (type.availability === 'category-rotation') {
      const ch = championFor(day, bonusesConfig);
      if (ch && categoriesById[ch.category]?.enabled !== false) {
        make(type.id, { name: ch.name, category: ch.category, description: `${categoriesById[ch.category]?.name || ch.category} champion challenge` });
      }
    } else if (type.availability === 'streak') {
      const unlocked = dayState?.streakUnlocks || 0;
      const max = type.maxPerDay ?? 1;
      for (let i = 1; i <= max; i++) {
        make(`${type.id}-${i}`, i <= unlocked ? {} : { locked: true, lockReason: `Answer ${type.streakRequired} in a row to unlock` });
      }
    }
  }
  return out;
}

export function specialProgress(dayState, special, bank) {
  if (!special) return null;
  const answers = [
    ...Object.entries(dayState?.answers || {}).map(([qid, a]) => ({ qid, correct: a.correct })),
    ...Object.values(dayState?.bonus || {}).filter((s) => s.answered).map((s) => ({ qid: s.questionId, correct: s.correct })),
  ];
  const progress = answers.filter((a) => {
    if (!a.correct) return false;
    const m = bank.meta(a.qid);
    return m && m.category === special.category && (!special.subcategory || m.subcategory === special.subcategory);
  }).length;
  return { ...special, progress: Math.min(progress, special.target), done: progress >= special.target };
}
