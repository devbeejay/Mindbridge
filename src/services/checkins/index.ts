import { deviceStore } from '@/services/storage/keyValueStore';

import { createLocalCheckInStore } from './localCheckInStore';

export * from './types';
export { createLocalCheckInStore, defaultReminderPrefs } from './localCheckInStore';

/** Swap point: the app's check-in store. Saved on the device only for now. */
export const checkInStore = createLocalCheckInStore(deviceStore);
