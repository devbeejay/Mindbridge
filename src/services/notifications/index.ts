import * as Notifications from 'expo-notifications';
import { Linking } from 'react-native';

import type { NotificationPermission, NotificationService } from './types';

export type { NotificationPermission, NotificationService } from './types';

function toPermission(p: Notifications.NotificationPermissionsStatus): NotificationPermission {
  if (p.granted) return 'granted';
  // Android 13+ and iOS stop showing the prompt after a refusal.
  if (p.status === 'denied' || !p.canAskAgain) return 'denied';
  return 'undetermined';
}

export const notificationService: NotificationService = {
  async getPermission() {
    return toPermission(await Notifications.getPermissionsAsync());
  },
  async requestPermission() {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted || !current.canAskAgain) return toPermission(current);
    return toPermission(await Notifications.requestPermissionsAsync());
  },
  async openSettings() {
    await Linking.openSettings();
  },
};
