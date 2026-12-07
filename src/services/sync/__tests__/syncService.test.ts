import { createMemoryStore } from '@/services/storage/keyValueStore';

import { createMockRemote } from '../mockRemote';
import { createSyncService } from '../syncService';
import type { Connectivity, ConnectivityMonitor } from '../types';

function fakeConnection(initial: Connectivity) {
  let current = initial;
  const listeners = new Set<(c: Connectivity) => void>();
  const monitor: ConnectivityMonitor = {
    current: async () => current,
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
  return {
    monitor,
    set(c: Connectivity) {
      current = c;
      listeners.forEach((l) => l(c));
    },
  };
}

const wifi: Connectivity = { online: true, type: 'wifi' };
const cellular: Connectivity = { online: true, type: 'cellular' };
const offline: Connectivity = { online: false, type: 'none' };

function setup(initial: Connectivity = wifi) {
  const store = createMemoryStore();
  const remote = createMockRemote({ latencyMs: 0 });
  const net = fakeConnection(initial);
  const service = createSyncService({ store, remote, connectivity: net.monitor, debounceMs: 10 });
  return { store, remote, net, service };
}

const checkIn = (id: string, version = '2026-12-06T08:00:00.000Z') => ({ kind: 'checkin' as const, entityId: id, version, changedAt: version });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

async function flush() {
  await jest.runOnlyPendingTimersAsync();
  await jest.runOnlyPendingTimersAsync();
}

it('sends queued changes when online and remembers them as synced', async () => {
  const { service, remote } = setup();
  await service.start();
  await service.enqueue(checkIn('a'));
  await service.enqueue({ kind: 'journal', entityId: 'j1', version: 'v1', changedAt: '2026-12-06T09:00:00.000Z' });
  expect(service.getState().pending).toHaveLength(2);

  await flush();

  const s = service.getState();
  expect(s.pending).toHaveLength(0);
  expect(s.status).toBe('idle');
  expect(s.recent.map((r) => r.key)).toEqual(expect.arrayContaining(['checkin:a', 'journal:j1']));
  expect(s.lastSyncedAt).not.toBeNull();
  expect([...remote.received().keys()]).toEqual(expect.arrayContaining(['checkin:a', 'journal:j1']));
});

it('does not queue the same version twice, but queues a newer one', async () => {
  const { service } = setup(offline);
  await service.start();
  await service.enqueue(checkIn('a', 'v1'));
  await service.enqueue(checkIn('a', 'v1'));
  expect(service.getState().pending).toHaveLength(1);
  await service.enqueue(checkIn('a', 'v2'));
  expect(service.getState().pending).toEqual([expect.objectContaining({ key: 'checkin:a', version: 'v2' })]);
});

it('keeps everything while offline and syncs when the connection comes back', async () => {
  const { service, net } = setup(offline);
  await service.start();
  await service.enqueue(checkIn('a'));
  await flush();
  expect(service.getState().status).toBe('offline');
  expect(service.getState().pending).toHaveLength(1);

  net.set(wifi);
  expect(service.getState().backOnline).toBe(true);
  await flush();
  expect(service.getState().pending).toHaveLength(0);
});

it('waits for Wi-Fi when "Sync on Wi-Fi only" is on, unless Sync now is tapped', async () => {
  const { service } = setup(cellular);
  await service.start();
  await service.updateSettings({ wifiOnly: true });
  await service.enqueue(checkIn('a'));
  await flush();
  expect(service.getState().status).toBe('waitingForWifi');

  await service.syncNow({ force: true });
  expect(service.getState().pending).toHaveLength(0);
});

it('retries after a failed request without losing anything', async () => {
  const { service, remote } = setup();
  await service.start();
  remote.failNext(1);
  await service.enqueue(checkIn('a'));
  await jest.advanceTimersByTimeAsync(20);
  expect(service.getState().status).toBe('error');
  expect(service.getState().pending[0].attempts).toBe(1);

  await jest.advanceTimersByTimeAsync(5_000); // First retry after 5 s.
  expect(service.getState().pending).toHaveLength(0);
  expect(service.getState().status).toBe('idle');
});

it('keeps the queue on the device between launches', async () => {
  const first = setup(offline);
  await first.service.start();
  await first.service.enqueue(checkIn('a'));
  first.service.stop();

  const again = createSyncService({ store: first.store, remote: first.remote, connectivity: first.net.monitor });
  await again.start();
  expect(again.getState().pending.map((p) => p.key)).toEqual(['checkin:a']);
  // Already queued once: the bridge re-offering it on launch adds nothing.
  await again.enqueue(checkIn('a'));
  expect(again.getState().pending).toHaveLength(1);
});
