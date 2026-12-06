import { Linking } from 'react-native';

import { smsUrl, telUrl } from './phone';

export type LaunchResult = 'opened' | 'failed';

/**
 * Hands a number to the phone's own dialler or SMS app. MindBridge never
 * places a call or sends a message itself, and never does so automatically.
 *
 * We don't call canOpenURL first: it needs scheme declarations on iOS and
 * Android 11+, and openURL already rejects when nothing can handle the link
 * (a tablet with no phone, a desktop browser).
 */
async function open(url: string): Promise<LaunchResult> {
  try {
    await Linking.openURL(url);
    return 'opened';
  } catch {
    return 'failed';
  }
}

export const launcher = {
  call: (phone: string) => open(telUrl(phone)),
  text: (phone: string, body: string) => open(smsUrl(phone, body)),
};
