import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';

import { Checkbox } from '../Checkbox';
import { Chip } from '../Chip';
import { ChoiceCard } from '../ChoiceCard';
import { OtpInput, sanitizeCode } from '../OtpInput';
import { SegmentedControl } from '../SegmentedControl';
import { SelectGroup } from '../SelectGroup';
import { SwitchRow } from '../Switch';
import { TextField } from '../TextField';

describe('TextField', () => {
  it('labels the input and shows helper text', async () => {
    await render(<TextField label="Email address" helperText="We never share it" />);
    expect(screen.getByLabelText('Email address')).toBeOnTheScreen();
    expect(screen.getByText('We never share it')).toBeOnTheScreen();
  });

  it('replaces helper text with an announced error', async () => {
    await render(<TextField label="Email address" helperText="Hint" error="Enter a full email address" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a full email address');
    expect(screen.queryByText('Hint')).toBeNull();
  });

  it('marks optional fields and passes typing through', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Name" required={false} onChangeText={onChangeText} />);
    expect(screen.getByText('(optional)', { exact: false })).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Ada');
    expect(onChangeText).toHaveBeenCalledWith('Ada');
  });

  it('is not editable when disabled', async () => {
    await render(<TextField label="Email" disabled />);
    expect(screen.getByLabelText('Email')).toHaveProp('editable', false);
  });
});

describe('OtpInput', () => {
  it('keeps digits only and caps the length', () => {
    expect(sanitizeCode('12a-34 5678', 6)).toBe('123456');
  });

  it('reports the code and completion', async () => {
    const onChange = jest.fn();
    const onComplete = jest.fn();
    await render(<OtpInput value="" onChange={onChange} onComplete={onComplete} autoFocus={false} />);
    await fireEvent.changeText(screen.getByLabelText('6-digit code'), '12 34 56');
    expect(onChange).toHaveBeenCalledWith('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
  });
});

describe('Checkbox', () => {
  function Harness() {
    const [checked, setChecked] = useState(false);
    return <Checkbox checked={checked} onChange={setChecked} label="I agree" />;
  }

  it('toggles and reports its checked state', async () => {
    await render(<Harness />);
    const box = screen.getByRole('checkbox', { name: 'I agree' });
    expect(box).not.toBeChecked();
    await fireEvent.press(box);
    expect(screen.getByRole('checkbox', { name: 'I agree' })).toBeChecked();
  });

  it('does nothing when disabled', async () => {
    const onChange = jest.fn();
    await render(<Checkbox checked={false} onChange={onChange} label="Locked" disabled />);
    await fireEvent.press(screen.getByRole('checkbox'));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('SwitchRow', () => {
  it('toggles from anywhere on the row', async () => {
    const onValueChange = jest.fn();
    await render(<SwitchRow title="Streak nudge" value={false} onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('switch', { name: 'Streak nudge' }));
    expect(onValueChange).toHaveBeenCalledWith(true);
  });
});

describe('Chip and SelectGroup', () => {
  it('announces a radio group with the selected chip', async () => {
    const onPress = jest.fn();
    await render(
      <SelectGroup label="Energy" layout="wrap">
        <Chip label="Low" selected={false} onPress={onPress} />
        <Chip label="High" selected onPress={jest.fn()} />
      </SelectGroup>,
    );
    expect(screen.getByLabelText('Energy')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'High' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Low' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('uses checkbox chips for multiple choice', async () => {
    await render(<Chip role="checkbox" label="Work" selected onPress={jest.fn()} />);
    expect(screen.getByRole('checkbox', { name: 'Work' })).toBeChecked();
  });
});

describe('ChoiceCard', () => {
  it('is a radio named by title and subtitle', async () => {
    const onPress = jest.fn();
    await render(<ChoiceCard title="16 or 17" subtitle="Needs a guardian" selected={false} onPress={onPress} />);
    await fireEvent.press(screen.getByRole('radio', { name: '16 or 17. Needs a guardian' }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe('SegmentedControl', () => {
  it('selects a segment', async () => {
    const onChange = jest.fn();
    await render(
      <SegmentedControl
        options={[
          { value: 'email', label: 'Email' },
          { value: 'phone', label: 'Phone' },
        ]}
        value="email"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Email' })).toBeSelected();
    await fireEvent.press(screen.getByRole('tab', { name: 'Phone' }));
    expect(onChange).toHaveBeenCalledWith('phone');
  });
});
