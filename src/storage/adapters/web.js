// Browser adapter (web preview). Falls back to memory when storage is blocked.
import { createMemoryAdapter } from './memory.js';

export function createWebAdapter() {
  try {
    const ls = globalThis.localStorage;
    ls.setItem('__aura_test', '1');
    ls.removeItem('__aura_test');
    return { getItem: (k) => ls.getItem(k), setItem: (k, v) => ls.setItem(k, v), removeItem: (k) => ls.removeItem(k) };
  } catch (e) {
    return createMemoryAdapter();
  }
}
