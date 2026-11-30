// Validates all config + question files: npm run validate
import { loadConfig, loadQuestions } from '../tests/helpers.mjs';
import { validateContent } from '../src/core/validate.js';

const config = loadConfig();
const questions = loadQuestions(config.categories);
const { errors, warnings } = validateContent(config, questions);
warnings.forEach((w) => console.log('warning:', w));
errors.forEach((e) => console.log('ERROR:', e));
const counts = {};
questions.forEach((q) => (counts[q.category] = (counts[q.category] || 0) + 1));
console.log(`${questions.length} questions`, counts);
process.exit(errors.length ? 1 : 0);
