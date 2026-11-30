// World engine (Aura Kingdom). Worlds and unlock rules come from worlds.config.json.

export function isWorldUnlocked(world, ctx) {
  const u = world.unlock || {};
  if (u.minLevel !== undefined && ctx.level < u.minLevel) return false;
  if (u.minPoints !== undefined && ctx.totalPoints < u.minPoints) return false;
  if (u.achievement && !(ctx.achievements || {})[u.achievement]) return false;
  return true;
}

export function worldStates(ctx, worldsConfig) {
  return worldsConfig.worlds
    .filter((w) => w.active !== false)
    .map((w) => ({ ...w, unlocked: isWorldUnlocked(w, ctx) }));
}

export function unlockedWorldIds(ctx, worldsConfig) {
  return worldStates(ctx, worldsConfig).filter((w) => w.unlocked).map((w) => w.id);
}

// The most advanced unlocked world is the player's "current" home world.
export function currentWorld(ctx, worldsConfig) {
  const all = worldStates(ctx, worldsConfig);
  const open = all.filter((w) => w.unlocked);
  return open[open.length - 1] || all[0];
}
