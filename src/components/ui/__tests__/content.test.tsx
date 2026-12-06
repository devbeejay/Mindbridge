import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { MoodPicker } from '@/components/checkin/MoodPicker';
import { highContrastColors, lightColors, ThemeProvider } from '@/theme';

import { Card } from '../Card';
import { ListRow } from '../ListRow';
import { Note } from '../Note';
import { ProgressDots } from '../ProgressDots';
import { Tag } from '../Tag';
import { Text } from '../Text';

describe('ListRow', () => {
  it('is one button named by its text', async () => {
    const onPress = jest.fn();
    await render(<ListRow icon="wind" title="Box breathing" subtitle="2 min" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Box breathing. 2 min' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('says when it is locked and cannot be pressed', async () => {
    const onPress = jest.fn();
    await render(<ListRow icon="book" tone="locked" title="Journal" subtitle="Unlocks later" onPress={onPress} />);
    const row = screen.getByLabelText('Journal. Locked. Unlocks later');
    await fireEvent.press(row);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Note', () => {
  it('becomes one button with its action', async () => {
    const onPress = jest.fn();
    await render(
      <Note icon="checkGreen" actionLabel="Add detail" onPress={onPress}>
        Saved at 9:41
      </Note>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Saved at 9:41. Add detail' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('renders plain text when not pressable', async () => {
    await render(<Note tone="warning">No connection</Note>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('No connection')).toBeOnTheScreen();
  });
});

describe('Card', () => {
  it('is pressable only with onPress', async () => {
    const onPress = jest.fn();
    await render(
      <Card onPress={onPress} accessibilityLabel="Open">
        <Text>Body</Text>
      </Card>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe('ProgressDots', () => {
  it('clamps the index and announces the position', async () => {
    await render(<ProgressDots count={3} index={9} />);
    expect(screen.getByLabelText('Step 3 of 3')).toBeOnTheScreen();
  });
});

describe('Tag', () => {
  it('can be spoken differently from its label', async () => {
    await render(<Tag label="5" accessibilityLabel="5-day streak" />);
    expect(screen.getByLabelText('5-day streak')).toBeOnTheScreen();
  });
});

describe('MoodPicker', () => {
  it('offers five moods as radios and reports the choice', async () => {
    const onSelect = jest.fn();
    await render(<MoodPicker selected="okay" onSelect={onSelect} />);
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('radio', { name: 'Okay' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Low' }));
    expect(onSelect).toHaveBeenCalledWith('low');
  });
});

describe('Theme', () => {
  const colorOf = (el: ReturnType<typeof screen.getByText>) => StyleSheet.flatten(el.props.style).color;

  it('uses the light theme by default', async () => {
    await render(<Text color="textMuted">Muted</Text>);
    expect(colorOf(screen.getByText('Muted'))).toBe(lightColors.inkMuted);
  });

  it('switches every component to high contrast', async () => {
    await render(
      <ThemeProvider initialPreference="highContrast">
        <Text color="textMuted">Muted</Text>
      </ThemeProvider>,
    );
    expect(colorOf(screen.getByText('Muted'))).toBe(highContrastColors.inkMuted);
  });
});
