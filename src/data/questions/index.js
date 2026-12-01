// Question bank registry. To add a category: add a JSON file here, register it below,
// and add the category to src/config/categories.config.json (questionSource = key).
const SOURCES = {
  football: require('./football.json'),
  countries: require('./countries.json'),
  flags: require('./flags.json'),
  languages: require('./languages.json'),
  flemish: require('./flemish.json'),
  french: require('./french.json'),
  mathematics: require('./mathematics.json'),
};

export function loadQuestions(categoriesConfig) {
  const out = [];
  for (const c of categoriesConfig.categories) {
    const src = c.questionSource && SOURCES[c.questionSource];
    if (src) out.push(...src.questions);
  }
  return out;
}
