// Versioned profile documents. Add a migration (from -> from+1) whenever the profile shape changes;
// old saves are upgraded on load instead of being thrown away.

export const PROFILE_SCHEMA_VERSION = 1;

export function newProfile(player) {
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    playerId: player.id,
    characterFamily: player.characterFamily,
    standardPoints: 0,
    bonusPoints: 0,
    highestLevel: 1,
    answerStreak: 0,
    bestAnswerStreak: 0,
    dayStreak: { current: 0, longest: 0, lastPlayedDay: null },
    achievements: {},
    unlockedWorlds: [],
    unlockedCharacters: [],
    history: {},
    categoryStats: {},
    totals: { answered: 0, correct: 0, standardAnswered: 0, standardCorrect: 0, bonusAnswered: 0, bonusCorrect: 0, bonusByType: {}, dailyCompleted: 0, perfectDays: 0, specialsCompleted: 0 },
    days: {},
  };
}

// MIGRATIONS[n] upgrades a version-n document to version n+1.
export const MIGRATIONS = {
  0: (doc) => ({ ...newProfile({ id: doc.playerId, characterFamily: doc.characterFamily }), ...doc, schemaVersion: 1 }),
};

export function migrateProfile(doc, migrations = MIGRATIONS, target = PROFILE_SCHEMA_VERSION) {
  let d = doc;
  let v = d.schemaVersion || 0;
  while (v < target) {
    const m = migrations[v];
    if (!m) throw new Error(`No migration from profile schema v${v}`);
    d = m(d);
    v = d.schemaVersion;
  }
  return d;
}
