import { router } from 'expo-router';

import type { ReminderPrefs } from '@/services/checkins';

/** Back to Today, closing the check-in screens. */
export function goHome() {
  if (router.canDismiss()) router.dismissAll();
  else router.replace('/');
}

/**
 * End of a check-in. The reminder offer appears once, after the first
 * check-in that finishes normally (not after a rough day).
 */
export function finishCheckIn(prefs: ReminderPrefs) {
  if (!prefs.promptedAt) router.replace('/check-in/reminders');
  else goHome();
}

/** Close the check-in screens, then open a tab or screen such as /breathe. */
export function goHomeThen(path: '/breathe' | '/journal' | '/insights') {
  goHome();
  router.navigate(path);
}
