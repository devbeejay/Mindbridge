import { deviceStore } from '@/services/storage/keyValueStore';

import { createLocalCrisisStore } from './localCrisisStore';

export * from './types';
export { createLocalCrisisStore } from './localCrisisStore';
export { isValidPhone, normalisePhone, smsUrl, telUrl } from './phone';
export { launcher, type LaunchResult } from './launcher';

/** Swap point: where the trusted contact and safety plan are kept. On the device only. */
export const crisisStore = createLocalCrisisStore(deviceStore);
