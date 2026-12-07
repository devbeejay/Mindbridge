/** What can be synced. New record types add a kind here. */
export type SyncKind = 'checkin' | 'journal';

/** A change waiting to reach the server. One per record: a newer version replaces an older one. */
export type SyncItem = {
  /** `${kind}:${entityId}` */
  key: string;
  kind: SyncKind;
  entityId: string;
  /** Changes when the record changes (its updatedAt). */
  version: string;
  /** When the record was last changed, for "Yesterday, 9:42 PM". */
  changedAt: string;
  enqueuedAt: string;
  attempts: number;
};

/** A change the server has accepted, kept for the "Data and sync" list. */
export type SyncedRecord = Pick<SyncItem, 'key' | 'kind' | 'entityId' | 'version' | 'changedAt'> & { syncedAt: string };

export type ConnectionType = 'wifi' | 'cellular' | 'other' | 'none' | 'unknown';

export type Connectivity = {
  online: boolean;
  type: ConnectionType;
};

/** Watches the phone's connection. */
export interface ConnectivityMonitor {
  current(): Promise<Connectivity>;
  subscribe(listener: (c: Connectivity) => void): () => void;
}

/** The server side of sync. There is no backend yet, so the app uses createMockRemote(). */
export interface SyncRemote {
  /**
   * Send a batch. Resolves with the keys the server stored; anything not
   * listed stays queued. Rejects when the request itself fails.
   */
  push(items: SyncItem[]): Promise<{ accepted: string[] }>;
}

/** Choices on the Data and sync screen. */
export type SyncSettings = {
  /** Only sync automatically on Wi-Fi (or a wired connection). */
  wifiOnly: boolean;
  /** Lighter screens and no autoplay. Screens read it through useDataSaver(). */
  lowData: boolean;
};

export type SyncStatus =
  /** Nothing waiting, or waiting for the next automatic attempt. */
  | 'idle'
  | 'syncing'
  | 'offline'
  /** Online on mobile data with "Sync on Wi-Fi only" on. */
  | 'waitingForWifi'
  /** Last attempt failed; a retry is scheduled. */
  | 'error';

export type SyncState = {
  /** False until the queue has been read from the device. */
  ready: boolean;
  status: SyncStatus;
  connectivity: Connectivity;
  /** Waiting to be sent, oldest first. Includes items being sent right now. */
  pending: SyncItem[];
  /** Keys being sent right now. */
  inFlight: string[];
  /** Most recent accepted changes, newest first. */
  recent: SyncedRecord[];
  lastSyncedAt: string | null;
  /** Items in this run, for the progress bar. */
  progress: { done: number; total: number } | null;
  /** The connection came back during this session (Figma "You are back online"). */
  backOnline: boolean;
  settings: SyncSettings;
};

/** Offline-first sync: every change is saved on the device, queued here and sent when a connection allows. */
export interface SyncService {
  getState(): SyncState;
  subscribe(listener: (s: SyncState) => void): () => void;
  /** Read the queue from the device and start watching the connection. */
  start(): Promise<void>;
  stop(): void;
  /** Queue a changed record. Does nothing if this exact version is already queued or synced. */
  enqueue(input: { kind: SyncKind; entityId: string; version: string; changedAt: string }): Promise<void>;
  /**
   * Try now. Automatic runs respect "Sync on Wi-Fi only"; a tap on Sync now
   * passes force, because the person asked for it.
   */
  syncNow(opts?: { force?: boolean }): Promise<void>;
  updateSettings(patch: Partial<SyncSettings>): Promise<void>;
  /** Forget everything queued and synced (account deletion, Flow 8). */
  clear(): Promise<void>;
}
