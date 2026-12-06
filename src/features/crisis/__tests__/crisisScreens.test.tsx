import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { resetCrisisState } from '@/features/crisis/useCrisis';
import { createLocalCrisisStore } from '@/services/crisis';
import { createMemoryStore } from '@/services/storage/keyValueStore';

import NeedHelpScreen from '@/app/need-help';
import SafetyPlanSectionScreen from '@/app/crisis/safety-plan/[section]';
import TrustedContactScreen from '@/app/crisis/trusted-contact';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ section: 'coping' }),
  Redirect: () => null,
}));

beforeEach(() => {
  resetCrisisState(createLocalCrisisStore(createMemoryStore()));
  mockPush.mockReset();
  jest.spyOn(Linking, 'openURL').mockClear().mockResolvedValue(undefined);
});
afterEach(() => jest.restoreAllMocks());

describe('Need help now', () => {
  it('calls 112 only when tapped and offers the trusted contact setup', async () => {
    await render(<NeedHelpScreen />);
    expect(Linking.openURL).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Call 1 1 2, emergency services'));
    expect(Linking.openURL).toHaveBeenCalledWith('tel:112');
    expect(await screen.findByText('Did your call connect?')).toBeTruthy();

    await fireEvent.press(screen.getByText('Message a trusted contact'));
    expect(mockPush).toHaveBeenCalledWith('/crisis/trusted-contact');
  });

  it('shows the call failed state when the device cannot call', async () => {
    (Linking.openURL as jest.Mock).mockRejectedValueOnce(new Error('no dialler'));
    await render(<NeedHelpScreen />);
    await fireEvent.press(screen.getByText('Talk to a helpline'));
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith({ pathname: '/crisis/call-status', params: { state: 'failed', line: 'surpin' } }),
    );
  });
});

describe('Trusted contact', () => {
  it('validates, saves, and opens the SMS app pre-filled without sending', async () => {
    await render(<TrustedContactScreen />);
    await fireEvent.press(await screen.findByText('Save trusted contact'));
    expect(screen.getByText('Add their name')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Their name'), 'Ada');
    await fireEvent.changeText(screen.getByLabelText('Their phone number'), '0803 123 4567');
    await fireEvent.press(screen.getByText('Save trusted contact'));

    expect(await screen.findByText('Saved. Ada is your trusted contact.')).toBeTruthy();
    expect(Linking.openURL).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Text Ada now'));
    expect((Linking.openURL as jest.Mock).mock.calls[0][0]).toMatch(/^sms:08031234567[?&]body=Hi%2C%20it/);
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/crisis/message-ready', params: {} });
  });
});

describe('Safety plan step', () => {
  it('adds typed items and ideas, and removes them', async () => {
    await render(<SafetyPlanSectionScreen />);
    await fireEvent.changeText(screen.getByLabelText('Add something that helps'), 'Call my sister');
    await fireEvent.press(screen.getByText('Add'));
    expect(await screen.findByText('Call my sister')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Add: Take a cold shower'));
    expect(screen.queryByLabelText('Add: Take a cold shower')).toBeNull();

    await fireEvent.press(screen.getByLabelText('Remove Call my sister'));
    expect(screen.queryByText('Call my sister')).toBeNull();
  });
});
