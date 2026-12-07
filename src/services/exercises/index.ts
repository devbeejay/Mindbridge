import { deviceStore } from '@/services/storage/keyValueStore';

import { createLocalSessionStore } from './localSessionStore';
import { createPlaceholderAudioService } from './placeholderAudio';

export * from './types';
export { createLocalSessionStore, defaultExercisePrefs } from './localSessionStore';
export { createPlaceholderAudioService } from './placeholderAudio';

/** Swap point: exercise sessions and settings, on the device only for now. */
export const exerciseSessionStore = createLocalSessionStore(deviceStore);

/** Swap point: audio packs. Placeholder until recordings exist. */
const audio = createPlaceholderAudioService(deviceStore);
export const audioPackService = audio.service;

/** Preview builds and tests: make the next download fail once. */
export function failNextAudioDownload() {
  audio.control.failNext = true;
}
