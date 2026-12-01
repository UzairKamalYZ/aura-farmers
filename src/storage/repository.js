// Repository: game logic talks to this, never to the storage technology directly.
// An adapter only needs getItem(key) / setItem(key, string) / removeItem(key) (synchronous).
import { migrateProfile, newProfile } from './migrations.js';

const PREFIX = 'aura-farmers:';

export function createRepository(adapter) {
  const read = (key) => {
    const raw = adapter.getItem(PREFIX + key);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  };
  const write = (key, value) => adapter.setItem(PREFIX + key, JSON.stringify(value));

  return {
    loadProfile(player) {
      const doc = read(`player:${player.id}`);
      if (!doc) return newProfile(player);
      const migrated = migrateProfile(doc);
      if (migrated !== doc) write(`player:${player.id}`, migrated);
      return migrated;
    },
    saveProfile(profile) {
      write(`player:${profile.playerId}`, profile);
    },
    loadSettings(defaults) {
      return { ...defaults, ...(read('settings') || {}) };
    },
    saveSettings(settings) {
      write('settings', settings);
    },
    // Per-player customisation made in the Settings screen (overrides players.config.json).
    loadPlayerPrefs(playerId) {
      return read(`prefs:${playerId}`) || {};
    },
    savePlayerPrefs(playerId, prefs) {
      write(`prefs:${playerId}`, prefs);
    },
    exportAll(playerIds) {
      const out = { exportedAt: new Date().toISOString(), players: {}, prefs: {}, settings: read('settings') };
      playerIds.forEach((id) => { out.players[id] = read(`player:${id}`); out.prefs[id] = read(`prefs:${id}`); });
      return out;
    },
  };
}
