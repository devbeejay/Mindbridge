import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { DeviceTestTools } from '../DeviceTestTools';

const mockSchedule = jest.fn(async (_s: number) => {});
let mockList = [{ id: 'mindbridge.daily', title: 'How are you feeling today?', when: 'Every day at 20:00' }];
jest.mock('@/services/notifications/scheduler', () => ({
  scheduleTestReminder: (s: number) => mockSchedule(s),
  listScheduled: async () => mockList,
}));

test('lists what the phone has scheduled', async () => {
  await render(<DeviceTestTools />);
  expect(await screen.findByText('Every day at 20:00')).toBeTruthy();
});

test('schedules a test reminder and refreshes the list', async () => {
  await render(<DeviceTestTools />);
  await screen.findByText('Every day at 20:00');
  mockList = [...mockList, { id: 'mbtest.1', title: 'Test reminder', when: 'In 10 s' }];
  await fireEvent.press(screen.getByText('Send a test reminder in 10 seconds'));
  await waitFor(() => expect(mockSchedule).toHaveBeenCalledWith(10));
  expect(await screen.findByText('Test reminder')).toBeTruthy();
  expect(screen.getByText('Test reminder set for 10 seconds from now.')).toBeTruthy();
});
