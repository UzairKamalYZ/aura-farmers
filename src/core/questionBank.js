// Question repository. Keeps the answer key private: the UI only ever receives the
// presentation model from present(), and validates through check().
import { createRng, shuffle } from './util.js';

// Question types the engine can present. New types (matching, ordering, audio...) are
// added here with their own presenter + checker; the quiz flow stays the same.
export const QUESTION_TYPES = {
  'multiple-choice': {
    present: (q, rng) => ({ options: shuffle(q.options, rng) }),
    check: (q, answer) => answer === q.correctAnswer,
  },
  'true-false': {
    present: () => ({ options: ['True', 'False'] }),
    check: (q, answer) => String(answer) === String(q.correctAnswer),
  },
};

export function createQuestionBank(questions, categoriesConfig) {
  const enabled = new Set(categoriesConfig.categories.filter((c) => c.enabled !== false).map((c) => c.id));
  const meta = new Map();
  const secret = new Map(); // id -> full question including correctAnswer (never returned)

  for (const q of questions) {
    secret.set(q.id, q);
    meta.set(q.id, {
      id: q.id,
      category: q.category,
      subcategory: q.subcategory || null,
      difficulty: q.difficulty,
      type: q.type || 'multiple-choice',
      active: q.active !== false,
      bonusEligible: q.bonusEligible !== false,
      // Personal questions ("players": [...]) are only served to those players, as Aura Boosters.
      players: Array.isArray(q.players) && q.players.length ? q.players : null,
    });
  }

  const isLive = (m) => m.active && enabled.has(m.category) && QUESTION_TYPES[m.type];
  const isPlayable = (m) => isLive(m) && !m.players;

  return {
    size: () => meta.size,
    has: (id) => meta.has(id),
    meta: (id) => meta.get(id),
    // Shared questions for the quest and bonus missions (personal questions excluded).
    playable: () => [...meta.values()].filter(isPlayable),
    // Personal booster questions for one player, in file order.
    personal: (playerId) => [...meta.values()].filter((m) => isLive(m) && m.players && m.players.includes(playerId)),
    countsByCategory() {
      const out = {};
      for (const m of meta.values()) if (isPlayable(m)) out[m.category] = (out[m.category] || 0) + 1;
      return out;
    },
    // Presentation model: no correct answer, no explanation.
    present(id, seed) {
      const q = secret.get(id);
      if (!q) throw new Error(`Unknown question: ${id}`);
      const type = QUESTION_TYPES[q.type || 'multiple-choice'];
      return {
        id: q.id,
        type: q.type || 'multiple-choice',
        category: q.category,
        subcategory: q.subcategory || null,
        difficulty: q.difficulty,
        text: q.question,
        image: q.image || null,
        audio: q.audio || null,
        hint: q.hint || null,
        language: q.language || 'en',
        ...type.present(q, createRng(`${seed}:${id}`)),
      };
    },
    // Validation happens here, after the player has committed to an answer.
    check(id, answer) {
      const q = secret.get(id);
      if (!q) throw new Error(`Unknown question: ${id}`);
      const type = QUESTION_TYPES[q.type || 'multiple-choice'];
      return { correct: type.check(q, answer), correctAnswer: q.correctAnswer, explanation: q.explanation || '' };
    },
  };
}
