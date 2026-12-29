import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoodFace, MoodPicker, StreakBanner, StreakPill } from '@/components/checkin';
import { Columns, ContentColumn } from '@/components/layout';
import {
  Button,
  Card,
  CardDivider,
  Checkbox,
  CheckboxIndicator,
  Chip,
  ChoiceCard,
  Divider,
  FieldMessage,
  GetHelpButton,
  HeroBadge,
  IconButton,
  ListRow,
  Note,
  OtpInput,
  ProgressDots,
  RadioIndicator,
  SegmentedControl,
  SelectGroup,
  SwitchIndicator,
  SwitchRow,
  Tag,
  Text,
  TextField,
  type ButtonVariant,
} from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';
import type { MoodId } from '@/services/checkins';
import { textStyles, useTheme, useThemePreference, type TextStyleName } from '@/theme';

/**
 * Living gallery of the component library: every component with its
 * variants and states, in the active theme. Open it at /gallery in preview
 * builds (EXPO_PUBLIC_COMPONENT_GALLERY=1).
 */
export function ComponentGallery() {
  const t = useTheme();
  const layout = useLayout();
  const { mode, setPreference } = useThemePreference();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.surface }} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <ContentColumn size="wide" style={{ gap: t.spacing[8], paddingVertical: t.spacing[6] }}>
          <View style={{ gap: t.spacing[3] }}>
            <Text variant="display" color="pine" accessibilityRole="header">
              Components
            </Text>
            <Text color="inkMuted">
              MindBridge component library, Steady Ground tokens. {layout.width}px wide, {layout.device} layout.
            </Text>
            <SegmentedControl
              accessibilityLabel="Theme"
              options={[
                { value: 'light', label: 'Light' },
                { value: 'highContrast', label: 'High contrast' },
              ]}
              value={mode}
              onChange={setPreference}
            />
          </View>

          <ButtonsSection />
          <FormsSection />
          <SelectionSection />
          <ContentSection />
          <MoodSection />
          <TypeSection />
        </ContentColumn>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing[4] }}>
      <View style={{ gap: t.spacing[1] }}>
        <Text variant="title1" color="pine" accessibilityRole="header">
          {title}
        </Text>
        {note ? <Text color="inkMuted">{note}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function Demo({ label, children }: { label: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing[2] }}>
      <Text variant="labelStrong" color="inkMuted">
        {label}
      </Text>
      {children}
    </View>
  );
}

const VARIANTS: { v: ButtonVariant; label: string }[] = [
  { v: 'primary', label: 'Primary' },
  { v: 'secondary', label: 'Secondary' },
  { v: 'soft', label: 'Soft' },
  { v: 'neutral', label: 'Neutral outline' },
  { v: 'outlineStrong', label: 'Outline strong' },
  { v: 'apple', label: 'Apple' },
  { v: 'dashed', label: 'Dashed' },
  { v: 'danger', label: 'Danger' },
  { v: 'dangerOutline', label: 'Danger outline' },
  { v: 'text', label: 'Text link' },
];

function ButtonsSection() {
  const t = useTheme();
  const [loading, setLoading] = useState(false);
  const save = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };
  return (
    <Section title="Buttons" note="Pills, 48 tall (56 for lg). Press, Tab to focus, try the loading button.">
      <Columns columns={{ mobile: 1, tablet: 2, desktop: 3 }} stretch={false}>
        {VARIANTS.map(({ v, label }) => (
          <Demo key={v} label={label}>
            <Button variant={v} label={label} onPress={() => {}} />
            <Button variant={v} label="Disabled" disabled />
          </Demo>
        ))}
        <Demo label="Sizes and icons">
          <Button size="lg" label="Large, 56" onPress={() => {}} />
          <Button variant="secondary" icon="heart" label="With icon" onPress={() => {}} />
          <Button variant="soft" iconRight="chevronRight" label="Icon after" fullWidth={false} onPress={() => {}} />
        </Demo>
        <Demo label="Loading (spinner after 400ms)">
          <Button label="Save" loadingLabel="Saving…" loading={loading} onPress={save} />
        </Demo>
        <Demo label="Icon buttons and Get help">
          <View style={[styles.row, { gap: t.spacing[3] }]}>
            <IconButton icon="chevronLeft" accessibilityLabel="Go back" onPress={() => {}} />
            <IconButton icon="back" variant="ghost" accessibilityLabel="Back" onPress={() => {}} />
            <IconButton icon="heart" variant="soft" accessibilityLabel="Favourite" onPress={() => {}} />
            <IconButton icon="back" accessibilityLabel="Disabled" disabled />
          </View>
          <View style={[styles.row, { gap: t.spacing[3] }]}>
            <GetHelpButton onPress={() => {}} />
            <GetHelpButton floating onPress={() => {}} />
          </View>
        </Demo>
      </Columns>
    </Section>
  );
}

function FormsSection() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('12');
  return (
    <Section title="Text fields" note="Visible label, 48 tall. Focus shows a 2dp green edge; errors add an icon and a message.">
      <Columns columns={{ mobile: 1, tablet: 2 }} stretch={false}>
        <TextField label="Name" placeholder="What should we call you?" value={name} onChangeText={setName} />
        <TextField label="Email address" icon="mail" helperText="We only use it to sign you in." placeholder="you@example.com" />
        <TextField label="Phone number" value="080 1234" error="Enter all 11 digits, starting with 0." />
        <TextField label="Nickname" required={false} placeholder="Optional" />
        <TextField label="Email (locked)" value="ada@example.com" disabled />
        <TextField label="Anything on your mind?" multiline placeholder="A few words are enough." />
      </Columns>
      <Columns columns={{ mobile: 1, tablet: 2 }} stretch={false}>
        <Demo label="Code input">
          <OtpInput value={code} onChange={setCode} autoFocus={false} />
        </Demo>
        <Demo label="Code input, wrong code">
          <OtpInput value="123450" onChange={() => {}} error autoFocus={false} />
          <FieldMessage message="That code is wrong. Check the SMS and try again." />
        </Demo>
      </Columns>
    </Section>
  );
}

function SelectionSection() {
  const t = useTheme();
  const [agree, setAgree] = useState(false);
  const [nudge, setNudge] = useState(true);
  const [age, setAge] = useState<'adult' | 'teen'>('adult');
  const [energy, setEnergy] = useState<string | null>('Medium');
  const [topics, setTopics] = useState<string[]>(['Work']);
  const [range, setRange] = useState<'7' | '30' | '90'>('7');
  return (
    <Section title="Selection" note="Whole rows are the target. Space toggles on the web. Selection never relies on colour alone.">
      <Columns columns={{ mobile: 1, tablet: 2 }} stretch={false}>
        <Demo label="Checkbox">
          <Checkbox checked={agree} onChange={setAgree} label="I confirm this person is my parent or guardian." />
          <Checkbox checked onChange={() => {}} label="Checked with a description" description="Needed to keep your account safe." />
          <Checkbox checked={false} onChange={() => {}} label="Error" error />
          <Checkbox checked onChange={() => {}} label="Disabled" disabled />
        </Demo>
        <Demo label="Switch rows">
          <Card padding={0}>
            <SwitchRow title="Streak nudge" description="Only if you are about to miss a day" value={nudge} onValueChange={setNudge} />
            <CardDivider />
            <SwitchRow title="Disabled" value={false} onValueChange={() => {}} disabled />
          </Card>
        </Demo>
        <Demo label="Choice cards (radio)">
          <SelectGroup label="How old are you?">
            <ChoiceCard title="18 or older" selected={age === 'adult'} onPress={() => setAge('adult')} />
            <ChoiceCard title="16 or 17" subtitle="A parent or guardian approves" selected={age === 'teen'} onPress={() => setAge('teen')} />
            <ChoiceCard icon="student" title="With an icon" subtitle="User type" selected={false} onPress={() => {}} />
          </SelectGroup>
        </Demo>
        <Demo label="Chips">
          <SelectGroup label="Energy" layout="wrap">
            {['Low', 'Medium', 'High'].map((l) => (
              <Chip key={l} label={l} selected={energy === l} onPress={() => setEnergy(energy === l ? null : l)} />
            ))}
          </SelectGroup>
          <SelectGroup label="What is it about?" layout="wrap" multiple>
            {['Work', 'Family', 'Money', 'Health'].map((l) => (
              <Chip
                key={l}
                role="checkbox"
                label={l}
                fill={false}
                selected={topics.includes(l)}
                onPress={() => setTopics(topics.includes(l) ? topics.filter((x) => x !== l) : [...topics, l])}
              />
            ))}
          </SelectGroup>
          <Chip label="Disabled" selected={false} disabled onPress={() => {}} />
        </Demo>
        <Demo label="Segmented control">
          <SegmentedControl
            accessibilityLabel="Range"
            options={[
              { value: '7', label: '7 days' },
              { value: '30', label: '30 days' },
              { value: '90', label: '90 days' },
            ]}
            value={range}
            onChange={setRange}
          />
        </Demo>
        <Demo label="Indicators on their own">
          <View style={[styles.row, { gap: t.spacing[4] }]}>
            <CheckboxIndicator checked={false} />
            <CheckboxIndicator checked />
            <RadioIndicator selected={false} />
            <RadioIndicator selected />
            <SwitchIndicator value={false} />
            <SwitchIndicator value />
          </View>
        </Demo>
      </Columns>
    </Section>
  );
}

function ContentSection() {
  const t = useTheme();
  const [dot, setDot] = useState(0);
  return (
    <Section title="Content and feedback" note="Flat cards with 1dp edges. In high contrast, edges get darker and panels gain an outline.">
      <Columns columns={{ mobile: 1, tablet: 2, desktop: 3 }} stretch={false}>
        <Demo label="Cards">
          <Card gap={2}>
            <Text variant="title3">Outlined</Text>
            <Text color="inkMuted">Default card.</Text>
          </Card>
          <Card variant="sunken" gap={2}>
            <Text variant="title3">Sunken</Text>
            <Text color="inkMuted">Panels and wells.</Text>
          </Card>
          <Card variant="highlight" gap={2}>
            <Text variant="title3" color="onPrimary">
              Highlight
            </Text>
            <Text color="onDarkMuted">One per screen at most.</Text>
          </Card>
          <Card variant="help" onPress={() => {}} accessibilityLabel="Help card">
            <Text variant="labelStrong" color="helpInk">
              Help card (pressable)
            </Text>
          </Card>
        </Demo>
        <Demo label="List rows">
          <ListRow icon="wind" title="Box breathing, 2 min" subtitle="A gentle option for right now" onPress={() => {}} />
          <ListRow icon="heart" tone="help" title="Need help now?" subtitle="Free support, any time" onPress={() => {}} />
          <ListRow icon="book" tone="locked" title="Journal" subtitle="Unlocks when your guardian agrees" />
        </Demo>
        <Demo label="Notes">
          <Note icon="checkGreen" tone="success" actionLabel="Add detail" onPress={() => {}}>
            Saved at 9:41
          </Note>
          <Note icon="info" tone="neutral">
            Saved on this device, syncs later.
          </Note>
          <Note icon="wifiOff" tone="warning">
            No connection. We kept what you entered.
          </Note>
          <Note icon="alert" tone="danger">
            Something went wrong. Try again.
          </Note>
          <StreakBanner days={5} />
        </Demo>
        <Demo label="Tags">
          <View style={[styles.row, { gap: t.spacing[2] }]}>
            <Tag label="Low energy" />
            <Tag label="Heavy workload" tone="warning" />
            <Tag label="Neutral" tone="neutral" />
            <StreakPill days={5} />
          </View>
        </Demo>
        <Demo label="Progress dots and dividers">
          <ProgressDots count={3} index={dot} />
          <Button variant="text" label="Next dot" onPress={() => setDot((dot + 1) % 3)} />
          <Divider label="or continue with" />
          <Divider />
        </Demo>
        <Demo label="Hero badges">
          <HeroBadge icon="shieldBadge" height={96} />
          <HeroBadge icon="clock" badge="tint" tone="warning" height={96} />
        </Demo>
      </Columns>
    </Section>
  );
}

function MoodSection() {
  const t = useTheme();
  const layout = useLayout();
  const [mood, setMood] = useState<MoodId | null>('okay');
  const faceSize = layout.width < 340 ? 44 : layout.device === 'mobile' ? 52 : 60;
  return (
    <Section title="Mood" note="Faces in ink on their mood colour, with a word. Selected adds a ring and a bolder label.">
      <MoodPicker selected={mood} onSelect={setMood} compact={layout.width < 340} faceSize={faceSize} />
      <View style={[styles.row, { gap: t.spacing[4], alignItems: 'flex-end' }]}>
        <MoodFace mood="great" size={96} />
        <MoodFace mood="good" size={72} />
        <MoodFace mood="okay" size={52} selected />
        <MoodFace mood="low" size={48} />
        <MoodFace mood="rough" size={44} />
      </View>
    </Section>
  );
}

const TYPE: TextStyleName[] = ['numeral', 'display', 'title1', 'title2', 'title3', 'bodyLg', 'body', 'label', 'labelStrong', 'caption'];

function TypeSection() {
  const t = useTheme();
  return (
    <Section title="Type" note="DM Sans. Nothing under 16. Sizes follow the system font scale.">
      <Card gap={3}>
        {TYPE.map((name) => (
          <View key={name} style={[styles.row, { gap: t.spacing[4], alignItems: 'baseline' }]}>
            <Text variant="caption" color="inkMuted" style={styles.typeName}>
              {name} {textStyles[name].fontSize}/{textStyles[name].lineHeight}
            </Text>
            <Text variant={name} color={name === 'caption' ? 'inkMuted' : 'ink'} style={styles.flex}>
              {name === 'numeral' ? '4:00' : 'A calmer mind'}
            </Text>
          </View>
        ))}
      </Card>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  flex: { flex: 1 },
  typeName: { width: 150 },
});
