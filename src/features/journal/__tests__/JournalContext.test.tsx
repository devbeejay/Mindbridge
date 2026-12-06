import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { CheckInProvider } from '@/features/checkin/CheckInContext';
import { createLocalCheckInStore } from '@/services/checkins';
import { createLocalJournalStore, type JournalStore } from '@/services/journal';
import { createMemoryStore } from '@/services/storage/keyValueStore';

import { JournalProvider, useJournal } from '../JournalContext';

function setup(store: JournalStore) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <CheckInProvider store={createLocalCheckInStore(createMemoryStore())}>
      <JournalProvider store={store}>{children}</JournalProvider>
    </CheckInProvider>
  );
  return renderHook(() => useJournal(), { wrapper });
}

describe('JournalProvider', () => {
  it('saves entries and asks for the safety check-in once per entry', async () => {
    const { result } = await setup(createLocalJournalStore(createMemoryStore()));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let first: Awaited<ReturnType<typeof result.current.saveEntry>> | undefined;
    await act(async () => {
      first = await result.current.saveEntry({ body: 'I want to die', tags: [] });
    });
    expect(first!.showSafetyCheckIn).toBe(true);
    expect(result.current.entries).toHaveLength(1);

    let again: typeof first;
    await act(async () => {
      again = await result.current.saveEntry({ id: first!.entry.id, body: 'I want to die. Still.', tags: [] });
    });
    expect(again!.showSafetyCheckIn).toBe(false);

    let calm: typeof first;
    await act(async () => {
      calm = await result.current.saveEntry({ body: 'Long day at work', tags: ['work'] });
    });
    expect(calm!.showSafetyCheckIn).toBe(false);
  });

  it('keeps a failed save as a draft and retries it', async () => {
    const inner = createLocalJournalStore(createMemoryStore());
    let fail = true;
    const store: JournalStore = { ...inner, save: async (e) => (fail ? Promise.reject(new Error('disk full')) : inner.save(e)) };
    const { result } = await setup(store);
    await waitFor(() => expect(result.current.status).toBe('ready'));

    await act(async () => {
      await expect(result.current.saveEntry({ body: 'Today was heavy', tags: [] })).rejects.toThrow('disk full');
    });
    expect(result.current.unsaved?.body).toBe('Today was heavy');
    expect((await inner.getDraft())?.body).toBe('Today was heavy');

    fail = false;
    await act(async () => {
      await result.current.retryUnsaved();
    });
    expect(result.current.unsaved).toBeNull();
    expect(result.current.entries.map((e) => e.body)).toEqual(['Today was heavy']);
    expect(await inner.getDraft()).toBeNull();
  });

  it('shows the load error state when the journal cannot be read', async () => {
    const inner = createLocalJournalStore(createMemoryStore());
    const { result } = await setup({ ...inner, list: () => Promise.reject(new Error('nope')) });
    await waitFor(() => expect(result.current.status).toBe('error'));
  });
});
