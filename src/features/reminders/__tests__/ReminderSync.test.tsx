import { act, render, waitFor } from '@testing-library/react-native';
import { useEffect } from 'react';

import { CheckInProvider, useCheckIns } from '@/features/checkin/CheckInContext';
import { createLocalCheckInStore, defaultReminderPrefs } from '@/services/checkins';
import type { PlannedReminder, ReminderScheduler } from '@/services/reminders';
import { createMemoryStore } from '@/services/storage/keyValueStore';

import { ReminderSync } from '../ReminderSync';

let mockPermission: 'granted' | 'denied' = 'granted';
jest.mock('@/services/notifications', () => ({
  notificationService: { getPermission: async () => mockPermission },
}));
jest.mock('@/services/notifications/scheduler', () => ({ onReminderTap: () => () => {} }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

function fakeScheduler() {
  let plan: PlannedReminder[] = [];
  const s: ReminderScheduler & { ids(): string[] } = {
    apply: jest.fn(async (p) => {
      plan = p;
    }),
    cancelAll: jest.fn(async () => {
      plan = [];
    }),
    scheduledIds: async () => plan.map((r) => r.id),
    ids: () => plan.map((r) => r.id),
  };
  return s;
}

let api: ReturnType<typeof useCheckIns> | null = null;
function Grab() {
  const ctx = useCheckIns();
  useEffect(() => {
    api = ctx;
  });
  return null;
}

async function setup(scheduler: ReturnType<typeof fakeScheduler>) {
  const store = createLocalCheckInStore(createMemoryStore());
  await store.saveReminderPrefs({ ...defaultReminderPrefs, promptedAt: '2026-12-01T10:00:00Z', streakNudge: false });
  await render(
    <CheckInProvider store={store}>
      <ReminderSync scheduler={scheduler} />
      <Grab />
    </CheckInProvider>,
  );
  await waitFor(() => expect(api?.ready).toBe(true));
}

beforeEach(() => {
  mockPermission = 'granted';
  api = null;
});

it('schedules saved choices and cancels them when reminders are turned off', async () => {
  const scheduler = fakeScheduler();
  await setup(scheduler);
  await waitFor(() => expect(scheduler.ids()).toEqual(['mindbridge.daily']));

  await act(async () => {
    await api!.saveReminderPrefs({ ...api!.reminderPrefs, dailyReminder: false });
  });
  await waitFor(() => expect(scheduler.cancelAll).toHaveBeenCalled());
  expect(scheduler.ids()).toEqual([]);
});

it('schedules nothing when the phone blocks notifications', async () => {
  mockPermission = 'denied';
  const scheduler = fakeScheduler();
  await setup(scheduler);
  await waitFor(() => expect(scheduler.cancelAll).toHaveBeenCalled());
  expect(scheduler.apply).not.toHaveBeenCalled();
});
