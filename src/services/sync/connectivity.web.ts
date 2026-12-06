import type { Connectivity, ConnectivityMonitor } from './types';

/**
 * Web builds are design previews. The browser's online state is used, and a
 * preview can pretend to be offline or on mobile data with ?net=offline or
 * ?net=cellular in the address, or with the preview controls on Data and sync.
 */
let override: Connectivity | null = null;
const listeners = new Set<(c: Connectivity) => void>();

function fromQuery(): Connectivity | null {
  if (typeof window === 'undefined') return null;
  const net = new URLSearchParams(window.location.search).get('net');
  if (net === 'offline') return { online: false, type: 'none' };
  if (net === 'cellular') return { online: true, type: 'cellular' };
  if (net === 'wifi') return { online: true, type: 'wifi' };
  return null;
}
override = fromQuery();

function read(): Connectivity {
  if (override) return override;
  const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  return { online, type: online ? 'wifi' : 'none' };
}

const notify = () => listeners.forEach((l) => l(read()));

if (typeof window !== 'undefined') {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
}

/** Preview only: pretend the connection changed. null goes back to the real state. */
export function setPreviewConnectivity(c: Connectivity | null) {
  override = c;
  notify();
}

export const connectivityMonitor: ConnectivityMonitor = {
  async current() {
    return read();
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
