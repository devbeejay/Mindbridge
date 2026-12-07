import { router } from 'expo-router';

/** Back to Profile, whether this screen was pushed or opened directly. */
export function backToProfile() {
  if (router.canGoBack()) router.back();
  else router.replace('/profile');
}
