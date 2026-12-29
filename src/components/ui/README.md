# MindBridge component library

Shared UI for every screen. Built on the Steady Ground design system (`docs/design-system.md`, PR #4) and its tokens in `src/theme/tokens.ts`.

```tsx
import { Button, TextField, Card, ListRow } from '@/components/ui';
```

Gallery: run a build with `EXPO_PUBLIC_COMPONENT_GALLERY=1` and open `/gallery` to see every component, variant and state, with a Light / High contrast switch.

## Principles

- **Tokens, not values.** Components read colours, spacing, sizes, radii, type and motion from `useTheme()`. No raw hex or pixel values in a component; add a token to the design system first.
- **One base for interaction.** Everything you can press is built on `Touchable`, so all controls share the same states: pressed (8% ink overlay, never opacity), focused (2dp ring, `:focus-visible` on web), disabled (`disabledBg` + `inkMuted`), Space to toggle on the web, and accessibility state on native and web.
- **Composition.** Small parts compose into bigger ones: `CheckboxIndicator` inside `Checkbox`, `RadioIndicator` inside `ChoiceCard`, `Card` colours reused by `ListRow`. Indicators are exported for rows that draw their own layout.
- **Accessible by default.** Every control has a role, a name and a state. Targets are at least 48dp. Text is never under 16sp. Selection and errors never rely on colour alone.
- **Themed.** Wrap the app in `ThemeProvider` (done in `src/app/_layout.tsx`). Components work without it (light theme), which keeps tests and previews simple.

## Theme

```tsx
const t = useTheme();            // { mode, colors, spacing, sizes, radii, text, motion, elevation }
t.colors.green700; t.spacing[4]; t.sizes.tapMin; t.radii.lg; t.text.title1;

const { mode, setPreference } = useThemePreference(); // 'system' | 'light' | 'highContrast'

const useStyles = makeStyles((t) => ({ box: { padding: t.spacing[4], backgroundColor: t.colors.surface } }));
```

`system` follows Android "High contrast text" (iOS "Increase contrast"). The choice is saved on the device. Legacy names in `colors` (`primary`, `textMuted`...) still work and map to the tokens; new code should use token names.

## Components

| Component | Use | Key props |
|---|---|---|
| `Text` | All text | `variant` (`title1`, `body`, `label`, `caption`...), `color` (token), `weight` |
| `Button` | Actions | `variant` (`primary`, `secondary`, `soft`, `neutral`, `outlineStrong`, `apple`, `dashed`, `danger`, `dangerOutline`, `text`), `size` (`md` 48, `lg` 56), `loading`, `loadingLabel`, `icon`, `iconRight`, `fullWidth` |
| `IconButton` | Back, close, play | `icon`, `accessibilityLabel` (required), `variant` (`outline`, `ghost`, `soft`) |
| `GetHelpButton` | Crisis entry, every main screen | `floating`, `onPress` (defaults to the offline Need help route) |
| `TextField` | Labelled input | `label`, `helperText`, `error`, `icon`, `trailing`, `required`, `disabled`, `multiline` |
| `OtpInput` | Sign-in codes | `value`, `onChange`, `length`, `error`, `onComplete` |
| `FieldMessage` | Error or helper under a field | `message`, `tone` (`error`, `helper`) |
| `Checkbox` | Consent, confirmations | `checked`, `onChange`, `label`, `description`, `error`, `disabled` |
| `SwitchRow` | Settings rows | `value`, `onValueChange`, `title`, `description` |
| `ChoiceCard` | Single choice cards | `title`, `subtitle`, `selected`, `icon` |
| `Chip` | Quick choices | `label`, `selected`, `role` (`radio`, `checkbox`), `fill` |
| `SelectGroup` | Groups cards or chips for screen readers | `label`, `multiple`, `layout` (`stack`, `wrap`) |
| `SegmentedControl` | 7/30/90 days, Email/Phone | `options`, `value`, `onChange` |
| `Card`, `CardDivider` | Content containers | `variant` (`outlined`, `sunken`, `highlight`, `help`), `padding`, `gap`, `onPress` |
| `ListRow` | Tappable rows | `icon`, `title`, `subtitle`, `tone` (`default`, `help`, `locked`), `trailing` |
| `Note` | Status, tips, toasts | `tone` (`brand`, `success`, `neutral`, `warning`, `danger`), `icon`, `actionLabel`, `onPress`, `live` |
| `Tag` | Summary pills | `label`, `tone`, `icon` |
| `ProgressDots` | Carousels, steps | `count`, `index` |
| `Divider` | Rules, "or" dividers | `label` |
| `HeroBadge` | Decorative header art | `icon`, `badge`, `tone`, `height` |
| `MoodPicker`, `MoodFace` | Check-in (in `@/components/checkin`) | `selected`, `onSelect`, `compact`, `faceSize` |

Indicators: `CheckboxIndicator`, `RadioIndicator`, `SwitchIndicator` draw the control only; put them in a `Touchable` with the right role when a row needs its own layout (see the consent screen).

## Examples

```tsx
<Button label="Save detail" loading={saving} loadingLabel="Saving…" onPress={save} />
<Button variant="text" label="Wrong mood? Change it" onPress={change} />

<TextField label="Email address" icon="mail" value={email} onChangeText={setEmail}
  error={emailError} keyboardType="email-address" autoComplete="email" />

<SelectGroup label="Energy" layout="wrap">
  {options.map((o) => (
    <Chip key={o.value} label={o.label} selected={energy === o.value} onPress={() => setEnergy(o.value)} />
  ))}
</SelectGroup>

<Card padding={0}>
  <SwitchRow title="Streak nudge" description="Only if you are about to miss a day" value={on} onValueChange={setOn} />
</Card>

<Note icon="checkGreen" tone="success" actionLabel="Add detail" onPress={openDetail}>Saved at 9:41</Note>
<ListRow icon="book" tone="locked" title="Journal" subtitle="Unlocks when your guardian agrees" />
```

## Responsive behaviour

Components are fluid: they fill their container and never set a screen width. Text in chips, notes and rows wraps rather than clipping; button labels stay on one line. Layout across device classes comes from `ContentColumn`, `Columns` and `useLayout()` in `@/components/layout`; the mood picker shrinks its faces on the narrowest phones.

## Extending

1. Add any new colour or size to `docs/design-system.md`, then to `src/theme/tokens.ts` (both themes).
2. Build on `Touchable` for anything pressable, and pass `state` for checked/selected/busy.
3. Export the component and its props type from `index.ts`, add it to the gallery (`src/features/gallery/ComponentGallery.tsx`), and add a test in `__tests__`.

## Tests

`npm test` runs Jest (jest-expo) with React Native Testing Library. Token tests check every text pair reaches 4.5:1 in light and 7:1 in high contrast.
