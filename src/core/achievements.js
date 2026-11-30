// Achievement engine. Each condition "type" is a small function; achievements.config.json
// combines them with values, so new badges are pure data.

export const CONDITIONS = {
  totalCorrect: (p) => p.totals.correct,
  totalAnswered: (p) => p.totals.answered,
  dailyCompleted: (p) => p.totals.dailyCompleted,
  perfectDays: (p) => p.totals.perfectDays,
  categoryCorrect: (p, c) => p.categoryStats[c.category]?.correct || 0,
  categoriesCorrect: (p, c) => (c.categories || []).reduce((s, id) => s + (p.categoryStats[id]?.correct || 0), 0),
  dayStreak: (p) => p.dayStreak.longest,
  answerStreak: (p) => p.bestAnswerStreak,
  level: (p, c, ctx) => ctx.level,
  worldUnlocked: (p, c, ctx) => (ctx.unlockedWorlds.includes(c.world) ? 1 : 0),
  bonusCorrect: (p) => p.totals.bonusCorrect,
  bonusTypeCorrect: (p, c) => p.totals.bonusByType?.[c.bonusType] || 0,
  specialsCompleted: (p) => p.totals.specialsCompleted,
};

export function achievementProgress(achievement, profile, ctx) {
  const fn = CONDITIONS[achievement.condition.type];
  const target = achievement.condition.value ?? 1;
  const current = fn ? fn(profile, achievement.condition, ctx) : 0;
  return { current: Math.min(current, target), target, met: current >= target };
}

export function listAchievements(profile, ctx, achievementsConfig) {
  return achievementsConfig.achievements
    .filter((a) => a.active !== false)
    .map((a) => ({ ...a, unlocked: !!profile.achievements[a.id], unlockedOn: profile.achievements[a.id] || null, progress: achievementProgress(a, profile, ctx) }));
}

export function newlyEarned(profile, ctx, achievementsConfig) {
  return listAchievements(profile, ctx, achievementsConfig).filter((a) => !a.unlocked && a.progress.met);
}
