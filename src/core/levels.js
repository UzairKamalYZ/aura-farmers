// Aura engine: total points -> level, title and progress. Fully driven by levels.config.json.

export function levelInfo(points, levelsConfig) {
  const levels = levelsConfig.levels;
  const pts = Math.max(0, points || 0);
  let idx = 0;
  for (let i = 0; i < levels.length; i++) if (pts >= levels[i].minPoints) idx = i;
  const last = levels[levels.length - 1];
  const beyond = levelsConfig.beyondMax;

  let level = levels[idx].level;
  let title = levels[idx].title;
  let min = levels[idx].minPoints;
  let next = idx + 1 < levels.length ? levels[idx + 1].minPoints : null;

  if (next === null && beyond && beyond.pointsPerLevel > 0) {
    const extra = Math.floor((pts - last.minPoints) / beyond.pointsPerLevel);
    level = last.level + extra;
    title = extra > 0 ? beyond.title || last.title : last.title;
    min = last.minPoints + extra * beyond.pointsPerLevel;
    next = min + beyond.pointsPerLevel;
  }
  const span = next === null ? 1 : next - min;
  return {
    level,
    title,
    points: pts,
    levelMinPoints: min,
    nextLevelPoints: next,
    pointsToNext: next === null ? 0 : next - pts,
    progress: next === null ? 1 : Math.min(1, (pts - min) / span),
  };
}
