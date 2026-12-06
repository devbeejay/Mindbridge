import type { NotificationPermission, NotificationService } from './types';

export type { NotificationPermission, NotificationService } from './types';

/**
 * Web builds are only used for design previews, where there is no phone to ask.
 * This stand-in shows both outcomes: the first "Allow" acts like a phone that
 * blocks notifications (so the denied state can be seen), and "Open settings"
 * then acts like the person turning them on.
 */
let state: NotificationPermission = 'undetermined';

export const notificationService: NotificationService = {
  async getPermission() {
    return state;
  },
  async requestPermission() {
    if (state === 'undetermined') state = 'denied';
    return state;
  },
  async openSettings() {
    state = 'granted';
  },
};
