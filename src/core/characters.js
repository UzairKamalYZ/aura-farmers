// Character + evolution engine. Characters, families and stages come from characters.config.json.

export function stageForLevel(level, charactersConfig) {
  const stages = charactersConfig.evolutionStages.slice().sort((a, b) => a.minLevel - b.minLevel);
  let stage = stages[0];
  for (const s of stages) if (level >= s.minLevel) stage = s;
  return stage;
}

export function familyById(id, charactersConfig) {
  return charactersConfig.families.find((f) => f.id === id) || charactersConfig.families[0];
}

// Resolve the character a player shows at a level. Falls back to a generated
// character when a family has no explicit entry for a stage.
export function characterFor(familyId, level, charactersConfig) {
  const family = familyById(familyId, charactersConfig);
  const stage = stageForLevel(level, charactersConfig);
  const candidates = charactersConfig.characters
    .filter((c) => c.active !== false && c.family === family.id && level >= (c.unlockRequirements?.minLevel ?? c.minLevel ?? 1))
    .sort((a, b) => (b.minLevel ?? 1) - (a.minLevel ?? 1));
  const explicit = candidates.find((c) => c.stage === stage.id);
  const base = explicit || {
    id: `${family.id}-${stage.id}`,
    name: `${family.name} ${stage.name}`,
    description: `${stage.name} of the ${family.name}.`,
    family: family.id,
    stage: stage.id,
    minLevel: stage.minLevel,
    image: 'svg:warrior',
    animation: 'float',
    auraColor: family.colors.aura,
  };
  const charStage = charactersConfig.evolutionStages.find((s) => s.id === base.stage) || stage;
  return {
    ...base,
    stageName: charStage.name,
    tier: charStage.tier,
    accessories: base.accessories || charStage.defaultAccessories || [],
    colors: family.colors,
    emblem: family.emblem,
    familyName: family.name,
    auraColor: base.auraColor || family.colors.aura,
  };
}

// The full evolution path for a family, with lock state for a level.
export function evolutionPath(familyId, level, charactersConfig) {
  return charactersConfig.evolutionStages
    .slice()
    .sort((a, b) => a.minLevel - b.minLevel)
    .map((s) => ({ ...characterFor(familyId, s.minLevel, charactersConfig), unlocked: level >= s.minLevel, minLevel: s.minLevel }));
}

export function unlockedCharacterIds(familyId, level, charactersConfig) {
  return charactersConfig.characters
    .filter((c) => c.active !== false && c.family === familyId && level >= (c.unlockRequirements?.minLevel ?? c.minLevel ?? 1))
    .map((c) => c.id);
}
