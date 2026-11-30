// Builds the engine for the device: validated config + questions + local storage.
import { config } from '../config';
import { loadQuestions } from '../data/questions';
import { assertValidContent } from '../core/validate';
import { createGameEngine } from '../core/engine';
import { createRepository } from '../storage/repository';

import { createDeviceAdapter } from '../storage/adapters/device';

export function createEngine() {
  const questions = loadQuestions(config.categories);
  const { warnings } = assertValidContent(config, questions); // throws with readable errors
  if (warnings.length && __DEV__) console.log('Content warnings:\n' + warnings.join('\n'));
  return createGameEngine({ config, questions, repository: createRepository(createDeviceAdapter()) });
}
