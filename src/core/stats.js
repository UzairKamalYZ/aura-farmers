// Statistics engine: derived numbers for the statistics screen.
import { addDays } from './dates.js';

export function computeStats(profile, ctx, categoriesConfig) {
  const t = profile.totals;
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const day = addDays(ctx.today, -i);
    const d = profile.days[day];
    days.push({ day, correct: d?.correct || 0, answered: (d?.correct || 0) + (d?.incorrect || 0), points: (d?.standardPoints || 0) + (d?.bonusPoints || 0) });
  }
  const sumRange = (from, to) => {
    let s = 0;
    for (let i = from; i <= to; i++) { const d = profile.days[addDays(ctx.today, -i)]; s += (d?.standardPoints || 0) + (d?.bonusPoints || 0); }
    return s;
  };
  return {
    totalAnswered: t.answered,
    totalCorrect: t.correct,
    totalIncorrect: t.answered - t.correct,
    accuracy: t.answered ? Math.round((t.correct / t.answered) * 100) : 0,
    standardPoints: profile.standardPoints,
    bonusPoints: profile.bonusPoints,
    totalPoints: profile.standardPoints + profile.bonusPoints,
    level: ctx.level,
    highestLevel: Math.max(profile.highestLevel, ctx.level),
    currentStreak: profile.dayStreak.current,
    longestStreak: profile.dayStreak.longest,
    bestAnswerStreak: profile.bestAnswerStreak,
    daysPlayed: Object.values(profile.days).filter((d) => (d.correct || 0) + (d.incorrect || 0) > 0).length,
    categories: categoriesConfig.categories
      .filter((c) => c.enabled !== false || profile.categoryStats[c.id])
      .map((c) => {
        const s = profile.categoryStats[c.id] || { answered: 0, correct: 0 };
        return { id: c.id, name: c.name, icon: c.icon, color: c.color, answered: s.answered, correct: s.correct, accuracy: s.answered ? Math.round((s.correct / s.answered) * 100) : 0 };
      }),
    last7Days: days,
    thisWeekPoints: sumRange(0, 6),
    lastWeekPoints: sumRange(7, 13),
  };
}
