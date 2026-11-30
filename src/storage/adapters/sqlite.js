// SQLite adapter for iPhone / Android (expo-sqlite). Data lives in a key-value table
// inside the app's private database, so it survives restarts and works offline.
import * as SQLite from 'expo-sqlite';

export function createSqliteAdapter(name = 'aura-farmers.db') {
  const db = SQLite.openDatabaseSync(name);
  db.execSync(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL, updated_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
    INSERT OR IGNORE INTO meta (key, value) VALUES ('db_version', '1');`);
  return {
    getItem(key) {
      const row = db.getFirstSync('SELECT value FROM kv WHERE key = ?', [key]);
      return row ? row.value : null;
    },
    setItem(key, value) {
      db.runSync('INSERT OR REPLACE INTO kv (key, value, updated_at) VALUES (?, ?, ?)', [key, value, Date.now()]);
    },
    removeItem(key) {
      db.runSync('DELETE FROM kv WHERE key = ?', [key]);
    },
  };
}
