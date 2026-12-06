import * as Network from 'expo-network';

import type { Connectivity, ConnectivityMonitor } from './types';

function toConnectivity(s: Network.NetworkState): Connectivity {
  const type =
    s.type === Network.NetworkStateType.WIFI
      ? 'wifi'
      : s.type === Network.NetworkStateType.CELLULAR
        ? 'cellular'
        : s.type === Network.NetworkStateType.NONE
          ? 'none'
          : s.type === Network.NetworkStateType.UNKNOWN || s.type == null
            ? 'unknown'
            : 'other';
  // isInternetReachable catches "connected to Wi-Fi with no internet", common with mobile hotspots.
  const online = !!s.isConnected && s.isInternetReachable !== false;
  return { online, type };
}

/** The phone's connection through expo-network. */
export const connectivityMonitor: ConnectivityMonitor = {
  async current() {
    try {
      return toConnectivity(await Network.getNetworkStateAsync());
    } catch {
      return { online: true, type: 'unknown' };
    }
  },
  subscribe(listener) {
    const sub = Network.addNetworkStateListener((s) => listener(toConnectivity(s)));
    return () => sub.remove();
  },
};

/** Preview controls only exist on web builds. */
export function setPreviewConnectivity(_c: Connectivity | null) {}
