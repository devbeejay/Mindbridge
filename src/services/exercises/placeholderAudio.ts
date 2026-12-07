import type { KeyValueStore } from '@/services/storage/keyValueStore';

import type { AudioPackService } from './types';

const KEY = 'exercises.audioPacks.v1';

/**
 * Stand-in for audio downloads while there are no recordings. "Downloading"
 * takes a couple of seconds and only records the pack as present.
 * `failNext` lets previews and tests show the failed state.
 */
export function createPlaceholderAudioService(kv: KeyValueStore, opts: { stepMs?: number } = {}) {
  const stepMs = opts.stepMs ?? 400;
  const control = { failNext: false };
  const packs = async () => (await kv.get<string[]>(KEY)) ?? [];
  const service: AudioPackService = {
    async status(packId) {
      return (await packs()).includes(packId) ? 'ready' : 'missing';
    },
    async download(packId, onProgress, signal) {
      for (let i = 1; i <= 10; i += 1) {
        await new Promise((r) => setTimeout(r, stepMs));
        if (signal?.cancelled) throw new Error('cancelled');
        if (control.failNext && i === 6) {
          control.failNext = false;
          throw new Error('Download failed');
        }
        onProgress(i / 10);
      }
      const all = await packs();
      if (!all.includes(packId)) await kv.set(KEY, [...all, packId]);
    },
    async remove(packId) {
      await kv.set(KEY, (await packs()).filter((p) => p !== packId));
    },
  };
  return { service, control };
}
