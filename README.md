# Aura Farmers ⚡

**Learn. Play. Evolve. Rule Your Aura Kingdom.**

A fantasy knowledge-adventure for iPhone + Android (Expo). Hamdan and Muhammad share one phone; each answers quiz missions (no daily limit), earns Aura Energy, levels up, evolves their warrior and unlocks new worlds. Works offline, no accounts, no ads, no purchases.

## Run

```
Step 1: ./scripts/install-deps.sh
Step 2: npx expo start
Step 3: scan the QR code with Expo Go (iPhone + Android)

New package? Add it to scripts/packages.txt (not package.json).
```

## Test

```
npm test            # 34 automated tests (engine, rules, persistence, config)
npm run validate    # checks every config + question file
```

## Game

- Player select -> dashboard -> Aura Quest: no daily limit, +1 Aura per correct answer. Questions come in rounds of 20 and each is played once; when a player has answered every question they see a "New questions coming soon" screen until an update adds more (new questions become playable automatically). A daily goal of 20 still drives the daily achievements; day stats reset at midnight Europe/Luxembourg
- Aura Boosters: personal questions for one player, worth +100 Aura each (Hamdan: 31 Dutch strip-diagram word problems / strokenschema, built from his school worksheets). Each is played once; the worked solution is shown after a wrong answer
- Bonus missions (separate from the quest, max 3/day): Golden (+3), Double Aura (+2), Mystery (+2..4), Category Champion (+2), Streak Challenge (5 correct in a row, +3)
- Daily Special Challenge (+3), 17 achievements, 25+ levels, 7 warrior families x 7 evolution stages, 8 worlds
- Leaderboard, statistics (accuracy, categories, last 7 days), settings (sound, music, read-aloud, animations)

## Change content (no code changes)

| What | File |
|---|---|
| Players (name, warrior family, colour) | `src/config/players.config.json` |
| Per-player defaults (difficulty, round size, categories, boosters on/off, Aura per booster) | `customization` in `src/config/players.config.json`; can be changed per player in the app under Settings -> Player customization |
| Personal Aura Boosters | `src/data/questions/mathematics.json` (source: `content-src/build_math_questions.py`). Any question with `"players": ["hamdan"]` becomes a booster for those players only |
| Difficulty presets (easy / medium / hard mix), booster reward options | `difficultyPresets`, `boosters` in `src/config/game.config.json` |
| Round size / daily goal, category mix, difficulty mix, timezone, messages | `src/config/game.config.json` |
| Categories (enable/disable, icon, colour) | `src/config/categories.config.json` |
| Questions | `src/data/questions/*.json` (source: `content-src/build_questions.py`) |
| Levels + titles | `src/config/levels.config.json` |
| Character families, evolution stages, accessories | `src/config/characters.config.json` |
| Worlds + unlock levels | `src/config/worlds.config.json` |
| Bonus types, rewards, daily specials | `src/config/bonuses.config.json` |
| Achievements | `src/config/achievements.config.json` |
| Colours | `src/config/themes.config.json` |

New category: add `src/data/questions/<name>.json`, register it in `src/data/questions/index.js`, add it to `categories.config.json`. Config is validated at startup (and by `npm run validate`) with readable errors.

## Code map

- `src/core/` game engines (pure JS, unit tested): `engine.js` (entry point), `selection.js`, `questionBank.js` (keeps answers hidden from the UI), `levels.js`, `characters.js`, `worlds.js`, `bonus.js`, `achievements.js`, `stats.js`, `validate.js`
- `src/storage/` repository + versioned migrations; SQLite on the phone (`expo-sqlite`), localStorage on web
- `src/ui/` screens + code-drawn SVG warriors and worlds; `src/assets/sounds` original synthesised sounds (`node scripts/generate-sounds.mjs`)

## Auto-deploy on the Linux server

Runs Expo in the background (survives logout + reboot). Every minute it checks GitHub, pulls new commits, and restarts.

```
Step 1: cd ~ && git clone git@github.com:UzairKamalYZ/aura-farmers.git
Step 2: cd ~/aura-farmers && ./scripts/install-autodeploy.sh 8091 YOUR_EXPO_TOKEN   # token: expo.dev -> Access tokens
Step 3: Expo Go -> Enter URL manually -> exp://SERVER_IP:8091
```

- Server always matches GitHub: local edits on the server are overwritten on deploy.
- Logs: `journalctl --user -u aura-farmers -f`
- Deploy logs: `journalctl --user -u aura-farmers-deploy -f`
- Restart: `systemctl --user restart aura-farmers`
- Stop all: `systemctl --user disable --now aura-farmers aura-farmers-deploy.timer`
