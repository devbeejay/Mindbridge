import { createMemoryStore } from '@/services/storage/keyValueStore';

import { createLocalJournalStore } from '../localJournalStore';
import type { JournalEntry } from '../types';

const entry = (id: string, createdAt: string): JournalEntry => ({ id, createdAt, updatedAt: createdAt, body: id, tags: [], sync: 'pending' });

describe('local journal store', () => {
  it('lists newest first, replaces by id, removes and clears', async () => {
    const store = createLocalJournalStore(createMemoryStore());
    await store.save(entry('a', '2026-12-01T08:00:00Z'));
    await store.save(entry('b', '2026-12-03T08:00:00Z'));
    await store.save({ ...entry('a', '2026-12-01T08:00:00Z'), body: 'edited' });
    const list = await store.list();
    expect(list.map((e) => e.id)).toEqual(['b', 'a']);
    expect(list[1].body).toBe('edited');

    await store.remove('b');
    expect((await store.list()).map((e) => e.id)).toEqual(['a']);

    await store.saveDraft(entry('d', '2026-12-04T08:00:00Z'));
    expect((await store.getDraft())?.id).toBe('d');
    await store.clear();
    expect(await store.list()).toEqual([]);
    expect(await store.getDraft()).toBeNull();
  });
});
