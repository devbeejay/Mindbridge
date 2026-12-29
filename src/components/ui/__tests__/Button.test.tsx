import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { themes } from '@/theme';

import { Button, buttonVariantStyle, type ButtonVariant } from '../Button';

describe('Button', () => {
  it('renders its label as an accessible button and handles presses', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire when disabled and reports the state', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" disabled onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Save' });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
  });

  it('is busy while loading and only shows the spinner text after 400ms', async () => {
    jest.useFakeTimers();
    await render(<Button label="Save" loadingLabel="Saving…" loading onPress={jest.fn()} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeBusy();
    expect(screen.queryByText('Saving…')).toBeNull();
    await act(() => jest.advanceTimersByTime(400));
    expect(screen.getByText('Saving…')).toBeOnTheScreen();
    jest.useRealTimers();
  });

  it('uses a separate accessibilityLabel when given', async () => {
    await render(<Button label="Change" accessibilityLabel="Change today's mood" />);
    expect(screen.getByRole('button', { name: "Change today's mood" })).toBeOnTheScreen();
  });

  it('lightens the primary green on hover', () => {
    const c = themes.light.colors;
    expect(buttonVariantStyle('primary', themes.light)).toMatchObject({
      bg: c.green700,
      hoverBg: c.green600,
      pressedBg: c.pine800,
    });
  });

  it('keeps the Apple button white with black text in both themes', () => {
    for (const theme of Object.values(themes)) {
      expect(buttonVariantStyle('apple', theme)).toMatchObject({ bg: '#FFFFFF', text: '#000000' });
    }
  });

  it('has colours for every variant in both themes', () => {
    const variants: ButtonVariant[] = [
      'primary',
      'secondary',
      'soft',
      'neutral',
      'outlineStrong',
      'apple',
      'dashed',
      'danger',
      'dangerOutline',
      'text',
    ];
    for (const theme of Object.values(themes)) {
      for (const v of variants) {
        const s = buttonVariantStyle(v, theme);
        expect(s.text).toMatch(/^#/);
        expect(s.bg).toBeTruthy();
      }
    }
  });
});
