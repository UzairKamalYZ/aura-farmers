// Loads all configuration files. Edit the JSON files to change the game; no code changes needed.
export const config = {
  game: require('./game.config.json'),
  players: require('./players.config.json'),
  categories: require('./categories.config.json'),
  characters: require('./characters.config.json'),
  levels: require('./levels.config.json'),
  bonuses: require('./bonuses.config.json'),
  achievements: require('./achievements.config.json'),
  worlds: require('./worlds.config.json'),
  themes: require('./themes.config.json'),
};
