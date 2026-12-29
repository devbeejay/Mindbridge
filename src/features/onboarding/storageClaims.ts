import { encryptsOnThisPlatform } from '@/services/storage/keyValueStore';

/**
 * What we may promise about where entries are kept. The phone apps encrypt
 * everything saved (deviceStore, PR 18). A browser has no keystore, so the
 * web version keeps plain browser storage and must not claim encryption.
 */
export function storageClaims(encrypted = encryptsOnThisPlatform) {
  return encrypted
    ? {
        pill: 'Encrypted on this phone',
        welcome: 'Your journal and check-ins are encrypted on this phone.',
        consent: 'Encrypted on this phone. Export or delete them any time in Profile',
      }
    : {
        pill: 'Saved in this browser',
        welcome: 'Your journal and check-ins are saved in this browser.',
        consent:
          'Saved in this browser, not encrypted. The phone app encrypts them. Export or delete them any time in Profile',
      };
}
