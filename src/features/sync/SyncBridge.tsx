import { useEffect } from 'react';

import { useCheckIns } from '@/features/checkin/CheckInContext';
import { useJournal } from '@/features/journal/JournalContext';

import { useSyncService } from './SyncContext';

/**
 * Feeds saved records into the sync queue. Check-ins and journal entries are
 * saved on the device by their own stores; any record whose updatedAt has not
 * been queued yet is queued here, so those stores do not need to know about sync.
 * Journal drafts are never sent.
 */
export function SyncBridge() {
  const sync = useSyncService();
  const { ready, checkIns } = useCheckIns();
  const { entries } = useJournal();

  useEffect(() => {
    if (!ready) return;
    for (const c of checkIns) {
      if (c.sync === 'synced') continue;
      void sync.enqueue({ kind: 'checkin', entityId: c.id, version: c.updatedAt, changedAt: c.updatedAt });
    }
  }, [ready, checkIns, sync]);

  useEffect(() => {
    for (const e of entries) {
      if (e.sync === 'synced') continue;
      void sync.enqueue({ kind: 'journal', entityId: e.id, version: e.updatedAt, changedAt: e.updatedAt });
    }
  }, [entries, sync]);

  return null;
}
