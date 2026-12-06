import { fireEvent, render, screen } from '@testing-library/react-native';

import { exerciseById } from '@/features/exercises/content';

import { PromptPlayer } from '../players/PromptPlayer';
import { StepPlayer } from '../players/StepPlayer';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), back: jest.fn(), canGoBack: () => true, push: jest.fn() },
  useLocalSearchParams: () => ({}),
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return { SafeAreaView: View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
});

describe('PromptPlayer (5-4-3-2-1)', () => {
  it('ticks off answers and moves to the next sense', async () => {
    await render(<PromptPlayer exercise={exerciseById['grounding-54321']} />);
    expect(screen.getByText('Name 5 things you can see')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Something you can see, 1 of 5'), 'My phone');
    await fireEvent.press(screen.getByRole('button', { name: 'Next sense: Feel' }));
    expect(screen.getByText('Name 4 things you can feel')).toBeOnTheScreen();
    expect(screen.getByLabelText('Step 2 of 5')).toBeOnTheScreen();
  });
});

describe('StepPlayer (muscle relaxation)', () => {
  it('starts, pauses and skips with Up next', async () => {
    await render(<StepPlayer exercise={exerciseById['muscle-relaxation']} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getAllByText('Paused').length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Up next: Legs. Skip to it' }));
    expect(screen.getByText('Press your knees together')).toBeOnTheScreen();
  });
});
