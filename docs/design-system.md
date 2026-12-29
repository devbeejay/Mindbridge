# MindBridge design system: Steady Ground

Status: proposal, 6 Dec 2026. Visual preview with swatches, type specimen and component previews: [MindBridge design system](https://claude.ai/artifact/CVyZ12x7hmcxABaPFyyNjB) (private until shared).

Sources: Figma file `miBxWiVZEEcjTanMfYstzd` (page 107:47121, components 377:834, accessibility notes 465:1934), `src/theme` on main, and PRD v1.2. Nothing in the app code changes with this document.

Contents: 1. Visual direction · 2. Colour palette · 3. Typography · 4. Spacing · 5. Grid and layout · 6. Components · 7. Iconography · 8. Interaction states · 9. Accessibility · 10. Changes and open items

MindBridge is a private self-care companion for people in Nigeria: mood check-ins, a guided journal, breathing and grounding, insights and one-tap crisis support. The visual system is called **Steady Ground**. It should feel like a calm, capable friend: warm, plain-spoken, never clinical and never loud.

This system formalises the existing MindBridge Figma file (deep green on white, cream as the brand paper, mint as the light accent, amber for help) and tightens it for PRD v1.2: Android first, 16sp minimum text, WCAG 2.1 AA, a high contrast mode, offline use and low data.

## 1. Visual direction

### Principles

1. **Calm before clever.** One primary action per screen. Generous space, flat surfaces, no decorative motion. A person who opens the app on a bad day should never have to work out what to do.
2. **Warm, not clinical.** Deep pine greens and a warm cream paper read as plants, shade and the outdoors, not hospitals. Green is also the colour of the Nigerian flag, so it feels familiar rather than imported. Copy uses wellness language, as the PRD asks ("How are you feeling right now?", not "Log symptoms").
3. **Help is one tap away, and never alarming.** The Get help pill is amber, on every main screen, and works offline. Red is kept for one thing only: calling emergency services, and destructive actions such as deleting the account.
4. **Private by default, and it shows.** Privacy states are plain words in the interface ("Saved on this device, syncs later"), never only an icon.
5. **Light on data, battery and memory.** Bundled fonts and SVG icons, no photography needed, flat colour instead of shadows and gradients. Every screen must work at 320dp wide on a 2GB Android phone with no connection.
6. **Legible for everyone.** 16sp is the smallest text anywhere. Hierarchy comes from weight, colour and space, not tiny type. Every colour pair is checked, and a high contrast theme is part of the system, not an afterthought.

### What it should not look like

- Not a meditation app at night: no starry gradients, glowing orbs, purple or lavender washes.
- Not a hospital: no clinical blue, no red crosses, no charts that look like lab results.
- Not soft UI (neumorphism): its low-contrast edges fail the 3:1 rule for controls.
- No emoji as icons, no stock photos of smiling people, no confetti.

### Quick rules

- Set every screen on `surface` with `ink` text. Use `cream` only for brand moments: splash, welcome, completion and store art.
- Use `green-700` for the one primary action and for links. Never put two `green-700` filled buttons on one screen.
- Use `mint` only for the active tab pill, the selected state on dark cards and the focus ring on dark surfaces.
- Use `help-bg`, `help-border`, `help-ink` and `help-icon` only for the Get help pill and crisis entry points.
- Use `danger` only for "Call emergency services (112)" and destructive actions.
- Set body copy in `body`, screen titles in `title-1`, buttons and tabs in `label`. Nothing below 16sp.
- Space in steps of 4: `space-2` (8) inside groups, `space-3` (12) between cards, `space-4` (16) inside cards, `space-8` (32) between sections, `screen-margin` (20) at the edges.
- Keep tap targets at least 48 by 48dp.
- Never use colour alone to carry meaning: pair it with a word, an icon or a shape.

## 2. Colour palette

### The palette

Light is the default theme. High contrast is an added theme for the PRD's high contrast mode: every text colour reaches 7:1 and every control edge reaches 3:1. Values marked "same" do not change.

#### Brand

| Token | Light | High contrast | Use |
|---|---|---|---|
| `pine` | #022317 | same | Strong headings, active tab label, immersive screens (breathing player) |
| `pine-800` | #063E2C | #022317 | Dark highlight cards (streak card), pressed primary button |
| `pine-raised` | #14513C | #063E2C | Raised panel and rule inside a `pine-800` card (check-in detail, today in the week strip) |
| `green-700` | #0C5941 | same | Primary buttons, links, secondary button outline, focus ring, chart line |
| `green-600` | #127455 | #0C5941 | Icon discs on dark cards |
| `green-100` | #D8F3E6 | same | Good mood, chart area fill |
| `green-soft` | #EDF6F1 | same | Soft buttons, selected rows, success notes |
| `mint` | #BFFEE2 | same | Active tab pill, Great mood, selected chip and focus ring on dark |
| `cream` | #F1EFE8 | same | Brand paper: splash, welcome, completion, store art |
| `calm` | #E3EEF6 | same (cards get a `border` edge) | Soft blue tint for calming suggestions on Today (breathing). `ink-muted` on it 4.65:1 |

#### Neutrals

| Token | Light | High contrast | Use |
|---|---|---|---|
| `ink` | #0B1F22 | same | All body text and titles |
| `ink-muted` | #5F6B72 | #3A464C | Secondary text, helper text, placeholders, inactive tabs |
| `surface` | #FFFFFF | same | Screen background, cards |
| `surface-sunken` | #F8FAFB | #FFFFFF | Panels, segmented controls, info notes, empty chart wells |
| `border` | #E2E2E2 | #5F6B72 | Card outlines, dividers (decorative in light) |
| `border-strong` | #7D878D | #3A464C | Inputs, checkboxes, switches when off, outline buttons that are not green |
| `disabled-bg` | #EEF1F2 | same | Disabled buttons, locked rows |

#### Help and status

| Token | Light | High contrast | Use |
|---|---|---|---|
| `help-bg` | #FEF3C7 | same | Get help pill, Need help now card |
| `help-border` | #F0D98A | #7A5200 | Get help pill outline |
| `help-ink` | #3D2A00 | same | Get help label |
| `help-icon` | #7A5200 | same | Heart icon in the Get help pill |
| `warning-ink` | #5A3D00 | same | Amber tags such as "Heavy workload" |
| `danger` | #B42318 | #8F1D14 | Emergency call button, destructive actions, error text |
| `danger-soft` | #FAEEEE | same | Error banners |
| `on-primary` | #FFFFFF | same | Text and icons on `green-700`, `danger`, `pine` |
| `on-dark-muted` | #A7C9BB | #C9E4D8 | Secondary text on `pine` and `pine-800` |

Success has no colour of its own. It uses `green-700` with a check icon and a word ("Saved"), so green never has to be told apart from red by hue.

#### Mood scale

| Token | Hex | Mood |
|---|---|---|
| `mood-great` | #BFFEE2 | Great |
| `mood-good` | #D8F3E6 | Good |
| `mood-okay` | #FEF3C7 | Okay |
| `mood-low` | #FDE4D2 | Low |
| `mood-rough` | #FBD5D5 | Rough |

Mood colours are fills behind a face drawn in `ink` and always sit above a text label. They run from cool to warm so the scale reads in order, but the face and the word carry the meaning, so the scale still works in greyscale and for colour-blind users.

### Why these colours

- **Deep green as the anchor.** `green-700` gives 8.33:1 with white, so it is safe for both filled buttons and text links, and it is the colour the Figma file already uses everywhere. Green says growth and calm, and in Nigeria it is the national colour, which lends familiarity and trust.
- **Cream as paper, white for work.** All ~70 Figma screens are white, and the warm cream (#F1EFE8) sits behind them on the canvas. Keeping working screens white keeps them crisp on cheap LCD panels; cream marks brand moments so the app still feels warm.
- **Mint as light, in small doses.** #BFFEE2 is bright. It works as a small signal (the active tab) and fails as a large fill, so its use is limited by rule.
- **Amber for help, red for emergencies.** Help should feel safe to tap. An amber pill is visible on every screen without looking like an alarm. Red is kept for the one moment that really is urgent.
- **One neutral family.** The ink and grey values lean slightly blue-green so they sit with the brand green. The stray neutral greys from Figma (#919191, #747474, #F8F8F8, #ECECEC) are folded into this family.

### What changed from the existing values

| Was | Now | Why |
|---|---|---|
| Placeholder `#919191` (`surface-500`) | `ink-muted` #5F6B72 | #919191 on white is 3.15:1, below the 4.5:1 that text needs. Placeholders are text. |
| `textSubtle` `#747474` | `ink-muted` #5F6B72 | Passed (4.67:1) but was a second, warmer grey doing the same job. One grey is easier to use. |
| `inputBorderStrong` `#919191` | `border-strong` #7D878D | #919191 is only 3.01:1 on the sunken panel, right on the edge. #7D878D is 3.67:1 on white and 3.51:1 on sunken. |
| `surfaceMuted` `#F8F8F8` and `backgroundAlt` `#F8FAFB` | `surface-sunken` #F8FAFB | Two nearly identical greys. Merged into one. |
| `tileMuted` `#ECECEC` | `disabled-bg` #EEF1F2 | Same job (locked rows), now in the same neutral family. |
| `primaryOnDark` `#147354` (raw hex) | `green-600` #127455 | Within a hair of the palette's 600 step. Using the palette value keeps one source. |
| `appleButton` `#0B1F22` | `ink` | Same value under a second name. |
| Disabled buttons at 50% opacity | `disabled-bg` with `ink-muted` text | Opacity drops white-on-green to about 2.5:1 and looks like a faded live button. Explicit colours read as clearly off and stay legible (4.83:1). |
| `brandPrimary` purple scale | Retired | Only used by the leftover "Pulse" screens in Flow 9 (now Phase 2). Lavender would make MindBridge look like every meditation app. |
| `statusWarning` and `statusCrisis` scales | Only the steps in use are kept | Fewer tokens, no unused colours to pick by mistake. |

### Data visualisation

- Mood line and area: `green-700` line, 2dp, over a `green-100` fill.
- Streak days: filled `green-700` disc with a white check for a done day, an outlined `border-strong` circle for a missed day. Done and missed differ by shape, not only colour.
- Bars (check-ins, minutes): `green-700`. A second series uses `pine` with a pattern or label, never a second hue alone.
- Every chart has a text summary above it, as the Figma notes require.

### Contrast ratios

Every pair the interface uses, checked with the WCAG 2.1 formula. Text needs 4.5:1 in light and 7:1 in high contrast. Icons, control edges and focus rings need 3:1. "Decorative" edges are not needed to find the control (the card or pill has text or a fill), so WCAG does not require 3:1 for them; high contrast mode raises them anyway.

| Pair | Light | Ratio | High contrast | Ratio | Used for |
|---|---|---|---|---|---|
| `ink` on `surface` | #0B1F22 / #FFFFFF | 17.03:1  | #0B1F22 / #FFFFFF | 17.03:1  | Body text, titles |
| `ink` on `surface-sunken` | #0B1F22 / #F8FAFB | 16.26:1  | #0B1F22 / #FFFFFF | 17.03:1  | Text on sunken panels |
| `ink` on `green-soft` | #0B1F22 / #EDF6F1 | 15.45:1  | #0B1F22 / #EDF6F1 | 15.45:1  | Text in selected rows |
| `ink` on `cream` | #0B1F22 / #F1EFE8 | 14.80:1  | #0B1F22 / #F1EFE8 | 14.80:1  | Text on brand paper |
| `ink-muted` on `surface` | #5F6B72 / #FFFFFF | 5.48:1  | #3A464C / #FFFFFF | 9.72:1  | Secondary text, helper, placeholder |
| `ink-muted` on `surface-sunken` | #5F6B72 / #F8FAFB | 5.23:1  | #3A464C / #FFFFFF | 9.72:1  | Secondary text on panels |
| `ink-muted` on `green-soft` | #5F6B72 / #EDF6F1 | 4.97:1  | #3A464C / #EDF6F1 | 8.82:1  | Secondary text in selected rows |
| `ink-muted` on `mint` | #5F6B72 / #BFFEE2 | 4.82:1  | #3A464C / #BFFEE2 | 8.56:1  | Inactive label beside active pill |
| `pine (heading)` on `surface` | #022317 / #FFFFFF | 16.73:1  | #022317 / #FFFFFF | 16.73:1  | Strong headings, active tab label |
| `pine` on `mint` | #022317 / #BFFEE2 | 14.73:1  | #022317 / #BFFEE2 | 14.73:1  | Active tab icon in pill |
| `green-700` on `surface` | #0C5941 / #FFFFFF | 8.33:1  | #0C5941 / #FFFFFF | 8.33:1  | Links, secondary button label |
| `green-700` on `green-soft` | #0C5941 / #EDF6F1 | 7.56:1  | #0C5941 / #EDF6F1 | 7.56:1  | Soft button label |
| `on-primary` on `green-700` | #FFFFFF / #0C5941 | 8.33:1  | #FFFFFF / #0C5941 | 8.33:1  | Primary button label |
| `on-primary` on `green-600` | #FFFFFF / #127455 | 5.75:1  | #FFFFFF / #0C5941 | 8.33:1  | Icon on icon disc |
| `on-dark` on `pine` | #FFFFFF / #022317 | 16.73:1  | #FFFFFF / #022317 | 16.73:1  | Immersive player text |
| `on-dark` on `pine-800` | #FFFFFF / #063E2C | 12.12:1  | #FFFFFF / #022317 | 16.73:1  | Text on dark highlight card |
| `on-dark-muted` on `pine-800` | #A7C9BB / #063E2C | 6.76:1  | #C9E4D8 / #022317 | 12.40:1  | Secondary text on dark card |
| `on-dark` on `pine-raised` | #FFFFFF / #14513C | 9.24:1  | #FFFFFF / #063E2C | 12.12:1  | Detail values, today's label |
| `on-dark-muted` on `pine-raised` | #A7C9BB / #14513C | 5.16:1  | #C9E4D8 / #063E2C | 8.98:1  | Detail labels |
| `mint` on `pine-800` | #BFFEE2 / #063E2C | 10.67:1  | #BFFEE2 / #022317 | 14.73:1  | Active chip / focus ring on dark |
| `on-danger` on `danger` | #FFFFFF / #B42318 | 6.57:1  | #FFFFFF / #8F1D14 | 8.92:1  | Call emergency services button |
| `danger` on `surface` | #B42318 / #FFFFFF | 6.57:1  | #8F1D14 / #FFFFFF | 8.92:1  | Danger outline label, error text |
| `danger` on `danger-soft` | #B42318 / #FAEEEE | 5.80:1  | #8F1D14 / #FAEEEE | 7.87:1  | Error banner text |
| `help-ink` on `help-bg` | #3D2A00 / #FEF3C7 | 12.33:1  | #3D2A00 / #FEF3C7 | 12.33:1  | Get help label |
| `help-icon` on `help-bg` | #7A5200 / #FEF3C7 | 6.22:1  | #7A5200 / #FEF3C7 | 6.22:1  | Get help heart icon |
| `warning-ink` on `help-bg` | #5A3D00 / #FEF3C7 | 8.97:1  | #5A3D00 / #FEF3C7 | 8.97:1  | Amber tags (Heavy workload) |
| `ink` on `mood-great` | #0B1F22 / #BFFEE2 | 14.99:1  | #0B1F22 / #BFFEE2 | 14.99:1  | Face + label, Great |
| `ink` on `mood-good` | #0B1F22 / #D8F3E6 | 14.50:1  | #0B1F22 / #D8F3E6 | 14.50:1  | Face + label, Good |
| `ink` on `mood-okay` | #0B1F22 / #FEF3C7 | 15.29:1  | #0B1F22 / #FEF3C7 | 15.29:1  | Face + label, Okay |
| `ink` on `mood-low` | #0B1F22 / #FDE4D2 | 13.95:1  | #0B1F22 / #FDE4D2 | 13.95:1  | Face + label, Low |
| `ink` on `mood-rough` | #0B1F22 / #FBD5D5 | 12.63:1  | #0B1F22 / #FBD5D5 | 12.63:1  | Face + label, Rough |
| `ink-muted` on `disabled-bg` | #5F6B72 / #EEF1F2 | 4.83:1  | #3A464C / #EEF1F2 | 8.56:1  | Disabled button label |
| `border-strong` on `surface` | #7D878D / #FFFFFF | 3.67:1  | #3A464C / #FFFFFF | 9.72:1  | Input, checkbox, switch-off outline |
| `border-strong` on `surface-sunken` | #7D878D / #F8FAFB | 3.51:1  | #3A464C / #FFFFFF | 9.72:1  | Input on sunken panel |
| `focus` on `surface` | #0C5941 / #FFFFFF | 8.33:1  | #0C5941 / #FFFFFF | 8.33:1  | Focus ring on light |
| `focus` on `green-soft` | #0C5941 / #EDF6F1 | 7.56:1  | #0C5941 / #EDF6F1 | 7.56:1  | Focus ring on soft |
| `help-border` on `surface` | #F0D98A / #FFFFFF | 1.40:1 (decorative) | #7A5200 / #FFFFFF | 6.92:1  | Get help pill outline |
| `border` on `surface` | #E2E2E2 / #FFFFFF | 1.30:1 (decorative) | #5F6B72 / #FFFFFF | 5.48:1  | Card outline, divider |

Two pairs look low but carry no meaning on their own: the `mint` tab pill on white (1.14:1) and the mood fills on white (1.17 to 1.35:1). The active tab is also marked by a bolder `pine` label and a filled icon, and each mood has a face and a word, so neither relies on the fill.

## 3. Typography

### Typeface

**DM Sans**, weights 400, 500 and 600, bundled with the app (no download at runtime, so text renders offline on first launch).

Why DM Sans: it is already in the Figma file and the code, it has open shapes and a tall x-height that stay clear at 16sp on low-density screens, and each weight is about 55 KB, so three weights add under 170 KB to the app. Weight 700 is dropped: 600 gives enough contrast and one less file ships.

#### A gap to close: the Naira sign and Nigerian languages

DM Sans has no ₦ and none of the letters Yoruba, Igbo and Hausa need (ẹ ọ ṣ ị ụ ɓ ɗ ƙ ǹ). Checked against both the font file the app ships and the current Google Fonts release. Android fills missing letters from the system font, so nothing breaks, but a price like ₦3,500 or a journal entry with a Yoruba name will mix two typefaces mid-word.

Recommendation:

1. **Phase 1:** add a ₦ glyph to DM Sans (the SIL Open Font Licence allows modified versions; check the licence for a Reserved Font Name before naming the fork). Prices are on the paywall, so this is visible at launch.
2. **Before Yoruba localisation (Phase 2):** move body text to a family that covers Nigerian languages. Of 20 Google families checked, only Noto Sans covers every letter and ₦. Onest covers every letter but ₦; Source Sans 3 misses only ƙ. Test these in real screens before choosing.

### Type scale

Sizes are in sp on Android (px on web). The 16sp floor from PRD v1.2 applies to every style, so hierarchy comes from weight, colour and space.

| Style | Size / line height | Weight | Letter spacing | Use |
|---|---|---|---|---|
| `numeral` | 48 / 56 | 600 | -0.5 | Breathing count, timer. Tabular figures. |
| `display` | 32 / 40 | 600 | -0.4 | Big moments: "5 days", "Okay. Saved.", prices |
| `title-1` | 24 / 32 | 600 | -0.2 | Screen titles: "Good morning", "Insights" |
| `title-2` | 20 / 28 | 600 | 0 | Sheet titles, card headings, step headings |
| `title-3` | 18 / 26 | 600 | 0 | Section headings: "Suggested for you" |
| `body-lg` | 18 / 28 | 400 | 0 | Reading text: exercise steps, journal entries, crisis copy |
| `body` | 16 / 24 | 400 | 0 | Default text |
| `label` | 16 / 22 | 500 | 0 | Buttons, chips, tabs, form labels, list row titles |
| `label-strong` | 16 / 22 | 600 | 0 | Active tab, emphasised labels |
| `caption` | 16 / 22 | 400 | 0 | Metadata and helper text, always in `ink-muted` |

Rules:

- One `title-1` per screen. Do not skip levels for looks.
- Sentence case everywhere, including buttons. No all-caps overlines; the Figma overlines ("BURNOUT RISK", "SEE") become `caption` in sentence case.
- Line length for reading text: 32 to 60 characters. On a 360dp phone, `body-lg` at the screen margins gives about 35 characters a line.
- Respect the system font size. Keep `allowFontScaling` on. Test at 100%, 130% and 200%. Only the tab bar caps scaling (see Grid and layout).
- Numbers that change in place (timers, counts) use tabular figures so they do not jitter.

### What changed from the existing scale

| Was (Figma) | Now | Why |
|---|---|---|
| `h5` 24/30 | `title-1` 24/32 | 32 keeps an 8-step rhythm and leaves room for descenders when the font is scaled up. |
| `h6` 20/24 | `title-2` 20/28 | 24 was tight (1.2) and clipped two-line headings at 130% font size. |
| `label1` 16/22 | `label` 16/22 | Kept. |
| `label2` 14/20, `label3` 12/16 | `label` 16/22 | PRD v1.2 sets a 16sp floor. The code already clamps these to 16; the scale now says so. |
| `body1` 18/28, `body2` 16/24 | `body-lg`, `body` | Kept. |
| `body3` 14/20, `body4` 12/16, `caption1` 10/12, `caption2` 9/10 | `caption` 16/22 in `ink-muted` | Same 16sp floor. Hierarchy now comes from colour, not size. |
| No display or numeral styles | `display`, `numeral` | The streak, saved and breathing screens already use big type without a named style. |
| Weight 700 loaded | Not loaded | No style needs it. |

## 4. Spacing system

A 4dp base unit with an 8dp rhythm. Names are multiples of 4, so `space-4` is 16dp and the name tells you the value.

| Token | dp | Use |
|---|---|---|
| `space-0-5` | 2 | Hairline nudges only (icon optical alignment) |
| `space-1` | 4 | Icon to its own label inside a tab, tight stacks |
| `space-2` | 8 | Between related items: icon and text, chips in a row, label and field |
| `space-3` | 12 | Between cards in a list, between a field and its helper text |
| `space-4` | 16 | Inside cards, list rows and sheets. Screen margin below 360dp. |
| `space-5` | 20 | Screen margin at 360dp and wider |
| `space-6` | 24 | Between a title and the content under it |
| `space-8` | 32 | Between sections of a screen |
| `space-10` | 40 | Above a closing primary action, empty state padding |
| `space-12` | 48 | Breathing room on immersive screens |
| `space-16` | 64 | Top padding on welcome and completion screens |

#### Sizes that are not spacing

| Token | dp | Use |
|---|---|---|
| `tap-min` | 48 | Smallest touch target (hit area, may be larger than the visual) |
| `control-height` | 48 | Buttons, inputs, chips, segmented controls |
| `control-height-lg` | 56 | The single main call to action on a full-screen step |
| `icon-sm` | 20 | Icons inside buttons and list rows |
| `icon-md` | 24 | Tab bar, top bar and standalone icons |
| `icon-disc` | 40 | Round icon backgrounds in list rows |

#### Radius

| Token | dp | Use |
|---|---|---|
| `radius-sm` | 8 | Small tags, progress bars |
| `radius-md` | 12 | Inputs, list rows, small cards |
| `radius-lg` | 16 | Cards, sheets, mood faces' tiles |
| `radius-xl` | 24 | Bottom sheet top corners, hero cards |
| `radius-full` | 999 | Buttons, pills, chips, the active tab pill |

### Why

- **4 and 8.** Android's own grid is 8dp and its icons sit on 4dp, so values snap to whole pixels at every Android density (1x to 4x). Fewer, predictable values also make Figma and code match without guessing.
- **Names that carry the value.** `space-4 = 16` is impossible to misremember. The old names (`xs2`, `xl3`, `xl6`) needed a lookup.
- **Pills for actions, rounded rectangles for content.** Anything you tap to act is a pill; anything that holds content is a rounded rectangle. This is already how the Figma file works, and it gives a reliable cue for what is tappable.

### What changed

| Was | Now | Why |
|---|---|---|
| Two collections, `space` and `size`, with the same values | One `space` scale plus a short list of named sizes | Two scales with the same numbers invited mixing. |
| 28, 60, 72 | Removed. Use 24 or 32, and 64 | Off the 8dp rhythm and used in only a few places. |
| `minTapTarget` 44 (Figma notes) | `tap-min` 48 | Android's accessibility scanner and Material guidance ask for 48dp. The app is Android-first, and 44 would be flagged. Buttons were already 48 tall. |
| Radius 2, 4, 32, 48 | Removed | Not used by any Phase 1 component. |

## 5. Grid and layout

### Screen grid

| Width class | Range | Columns | Margin | Gutter | Content width |
|---|---|---|---|---|---|
| Compact | 320 to 359dp | 4 | 16 | 12 | Fluid |
| Regular | 360 to 599dp | 4 | 20 | 12 | Fluid |
| Expanded | 600dp and up (tablets, foldables) | 8 | 24 | 16 | Max 560, centred |

Designs are drawn at 390 wide (as in Figma) and must be checked at 360 and 320. Most current Android phones are 360 to 412dp wide; 320 is the floor for older and very cheap devices.

On expanded screens, keep one reading column of at most 560dp. Lists may become two columns of cards. Do not stretch buttons past 560dp.

### Screen anatomy

1. **Status bar** (system).
2. **Top bar**, 56dp: back or close on the left, title, and the Get help pill on the right of every stack screen. Tab screens show a large `title-1` at the top of the content instead.
3. **Content**, scrolls. Cards stack with `space-3` between them, sections with `space-8`.
4. **Primary action.** On step and form screens it is pinned above the keyboard or the bottom edge. The keyboard must never cover it (Figma handoff note).
5. **Tab bar**, 5 tabs, at least 64dp plus the gesture-bar inset.

On tab screens the Get help pill floats at the bottom right, `space-4` above the tab bar, as in Figma. It never covers the last item in a list: add its height to the content's bottom padding.

### The tab bar at 320dp

**The tension:** five tabs with 16sp labels do not fit at 320dp once anyone enlarges their text.

Measured with DM Sans at 16sp (Medium; Semibold for the active tab):

| Label | Width at 16sp | At 130% text size |
|---|---|---|
| Breathe | 59.3dp (60.9 active) | 77.1dp |
| Insights | 58.7dp (60.6 active) | 76.3dp |
| Journal | 55.4dp | 72.0dp |
| Profile | 47.8dp | 62.1dp |
| Today | 47.0dp | 61.1dp |

At 320dp each tab gets 62.4dp. "Breathe" fits with 1.5dp to spare at default size and does not fit at Android's next size step (115%). At 360dp each tab gets 70.4dp, which holds until 115% and breaks at 130%. Shrinking labels to 12sp, as Figma does, breaks the PRD.

**Decision (Roseline, 6 Dec 2026): keep 16sp and switch to "active label only" when labels don't fit.**

- Measure the labels at the current font scale. If every label fits its tab, show all five.
- If any label would not fit, show the label only under the active tab. The other four show their icons alone, still announced by name to screen readers, with 48dp targets.
- Never cut a label with an ellipsis ("Insi…") and never wrap to two lines.
- Cap the tab bar's font scale at 200% so the bar height stays predictable.

This keeps the 16sp floor, keeps every target large, and only changes the bar for the people who need it. All five icons are distinct shapes (house, bars, wind, book, person), so they hold up without labels.

**Considered and not chosen:** go to four tabs and move Profile to an avatar button at the top of Today. That gives 78dp per tab at 320dp, which holds to about 125% text size. It is an information architecture change, so it is a product decision rather than a visual one.

### Why

- **Four columns, fluid.** Phone screens in this market vary a lot. A fluid four-column grid with fixed margins works from 320 to 599 without separate layouts.
- **One reading column on big screens.** Mental health content is read slowly. Lines longer than about 60 characters get harder to follow, and a stretched phone layout looks broken on a tablet.
- **Pinned actions.** People on small phones should not have to hunt for "Save" under the keyboard.

## 6. Component styles

Each component uses only tokens from this system. Previews of the main ones are in the Components tab.

### Buttons

All buttons are pills (`radius-full`), 48dp tall (`control-height`), `label` text, `space-5` (20dp) side padding, optional 20dp leading icon with `space-2` gap. Full width inside forms and sheets; content width in rows.

| Variant | Fill | Text | Edge | Use |
|---|---|---|---|---|
| Primary | `green-700` | `on-primary` | none | The one main action per screen |
| Secondary | `surface` | `green-700` | 1.5dp `green-700` | The alternative next to a primary ("Done for now") |
| Soft | `green-soft` | `green-700` | none | Low-emphasis actions inside cards ("Change contact") |
| Neutral outline | `surface` | `ink` | 1dp `border-strong` | Sign-in options ("Continue with email") |
| Apple | `surface` | black (#000000) | 1dp `border-strong` | "Continue with Apple" only. Apple allows only black or white |
| Danger | `danger` | `on-primary` | none | "Call emergency services (112)" only |
| Danger outline | `surface` | `danger` | 1.5dp `danger` | Destructive actions ("Delete my account") |
| Text | none | `green-700`, underlined | none | Tertiary links ("Wrong mood? Change it") |

`control-height-lg` (56dp) is for the single action at the bottom of a full-screen step. Never put two primary buttons on one screen. Pair a destructive button with a clear way out.

### Get help pill

`help-bg` fill, 1.5dp `help-border`, heart icon in `help-icon`, "Get help" in `label-strong` `help-ink`, 48dp tall. Top right of every stack screen, floating bottom right on tab screens. It opens Need help now, which is stored on the device and works offline.

### Tab bar

`surface` with a 1dp `border` top edge. Each tab: 24dp icon in a 56 by 32dp pill, label below in `label`. Active tab: `mint` pill, filled icon in `pine`, label in `label-strong` `pine`. Inactive: outline icon and label in `ink-muted`. See Grid and layout for the 320dp rule.

### Cards and list rows

- **Card:** `surface`, 1dp `border`, `radius-lg`, `space-4` padding. No shadow.
- **List row card:** 40dp `icon-disc` in `green-soft` with a `green-700` icon, title in `label`, one line of `caption` in `ink-muted`, chevron at the end. The whole row is one target, at least 64dp tall.
- **Highlight card:** `pine-800` fill, `on-primary` title, `on-dark-muted` body. One per screen at most (the streak card).
- **Help card:** `help-bg` with `help-border`, used for "Need help now?" in suggestion lists.
- **Note:** `surface-sunken` or `green-soft` panel, `radius-md`, `caption` text with a leading icon. Used for "Saved at 9:41", offline notices and tips.

### Mood picker

Five faces in a row, Great to Rough, each a 48dp disc in its `mood-*` colour with the face drawn in `ink`, and the mood name in `caption` below. Selected: 2dp `green-700` ring with a 2dp gap and the label in `label-strong`. At 320dp the row fits with `space-2` gaps (5 × 48 + 4 × 8 = 272dp).

### Chips and segmented controls

- **Choice chip:** 48dp tall pill, 1dp `border-strong`, `label` in `ink`. Selected: `green-700` fill, `on-primary` text and a check icon, so selection is not shown by colour alone.
- **Segmented control** (7 / 30 / 90 days): `surface-sunken` track, `radius-full`. Selected segment: `green-700` fill with `on-primary` text.

### Inputs

Label above in `label` (never a placeholder as the only label), field 48dp tall, `radius-md`, 1dp `border-strong`, `space-4` padding, `body` text, placeholder in `ink-muted`. Focus: 2dp `green-700` border. Error: 2dp `danger` border, an error icon and a message below in `danger`. Helper text below in `caption`. Text areas grow with their content to a cap, then scroll.

The 6-digit code input uses six 48dp boxes with `numeral`-style tabular digits at `title-2` size.

### Selection controls

- **Switch:** 52 by 32dp track. Off: `surface` with 2dp `border-strong`. On: `green-700` with a white thumb. The row label, not the switch, carries the meaning, and the whole row toggles it.
- **Checkbox:** 24dp, 2dp `border-strong`, `radius-sm`; checked is a `green-700` fill with a white check. Consent boxes start unticked.
- **Radio:** 24dp circle, same colours.

### Progress

- **Step bar** (exercise steps): segments 4dp tall, `radius-sm`, done in `green-700`, to-do in `border`. A "Step 3 of 8" text label sits with it.
- **Ring timer** (muscle relaxation): 8dp stroke, `green-700` on `border`, with the count in `numeral` inside.
- **Spinner:** only for waits over 400ms, with a text label ("Saving…").

### Sheets and dialogs

- **Bottom sheet:** `surface`, `radius-xl` top corners, a 32 by 4dp handle in `border-strong`, `space-6` padding, the `shadow-sheet` shadow, and a scrim of `ink` at 40%.
- **Dialog:** only to confirm a destructive step. Title in `title-2`, body in `body`, actions stacked full width on phones.

### Immersive screens

The breathing player uses `pine` as the whole screen, `on-primary` text, a `mint` focus ring, and chips in `pine-800` with `mint` when selected. This is the only place the app goes dark: it lowers glare during an exercise often done before sleep.

### Elevation

Flat by default. Two shadows only: `shadow-sheet` for bottom sheets and `shadow-float` for the floating Get help pill when it sits over scrolling content. Borders separate everything else. Shadows cost rendering time on low-end Android and add visual noise.

### Why

- **Few variants, each with one job.** A person in distress should be able to read the screen at a glance. If every action looks different, nothing stands out.
- **Built from the Figma components.** Primary, secondary, soft, danger and danger outline buttons, the tab bar and the Get help pill come straight from the Components section of the Figma file. The neutral outline, chips, inputs and selection controls formalise patterns already drawn in Flows 1 to 8.

## 7. Iconography

### Style

- **Line icons** on a 24dp grid with a 2dp live area margin (20dp of drawing).
- **1.5dp stroke**, round caps and joins, no fill. This is the style of the Figma tab bar and Get help icons already in the code.
- **Filled variant only for the active tab**, so the selected tab differs in shape as well as colour.
- Corners on a 2dp radius where the shape allows. Simple geometry, no perspective, no detail below 2dp.
- Colour comes from the context: `ink` by default, `ink-muted` when inactive, `green-700` in icon discs, `on-primary` on dark or filled backgrounds, `help-icon` in the Get help pill.

### Sizes

| Token | dp | Use |
|---|---|---|
| `icon-sm` | 20 | Inside buttons, list rows, notes |
| `icon-md` | 24 | Tab bar, top bar, standalone |
| `icon-disc` | 40 | Round background behind a 20dp icon in list rows |

The touch area is always at least 48dp, whatever the icon size.

### Set

Keep one set, exported from Figma as SVG and drawn in code with `react-native-svg`, so icons are crisp at every density and cost a few hundred bytes each. No icon font (it downloads every glyph and cannot be read by screen readers) and no PNGs.

Where Figma has no icon yet, draw new ones to the rules above. If a library is used to fill gaps, pick one line set with a matching 1.5dp stroke and redraw it in the MindBridge grid rather than mixing two styles. Lucide is the closest open match.

Core icons for Phase 1: home, chart, wind (breathe), book (journal), user, heart (help), phone, message, check, close, back, chevron, plus, lock, cloud-off (offline), sync, bell, moon (quiet hours), shield (privacy), download (export), trash, timer, play, pause, headphones (audio), vibrate (haptics), flame (streak).

### Rules

- Every icon-only button has a spoken label ("Close", "Play").
- Icons support words; they do not replace them. The only icon-only controls are close, back, play and pause, and the tab bar when labels are hidden at large text sizes.
- No emoji in the interface. The mood faces are drawn icons, so they look the same on every phone and can be given names for screen readers.
- Status icons pair with words: a check with "Saved", a cloud with a line through it with "Offline".
- Faces, hands and people are drawn without skin tone, ethnicity or gender cues.

### Why

Line icons at 1.5dp match DM Sans's stroke weight at 16sp, so text and icons look like one family. SVG keeps the app small and offline-safe. A single style avoids the patchwork look that happens when icons come from several libraries.

## 8. Interaction states

Every interactive component has the states below. No state relies on colour alone, and no state relies on opacity, which lowers contrast.

| State | Visual | Notes |
|---|---|---|
| Default | As specified per component | |
| Hover | Primary: fill goes to `green-600`. Apple: `surface-sunken`. | Mouse only (web and desktop). White text stays at 5.75:1. |
| Pressed | Primary: fill goes to `pine-800`. Other surfaces: an `ink` overlay at 8%. On Android, a bounded ripple (`ink` at 12% on light, white at 24% on green). | Shows within 100ms. No scale or bounce. |
| Focused | 2dp ring in `green-700` (`mint` on dark), 2dp away from the edge | For keyboards, switch access and TalkBack focus. Never removed. |
| Selected | `green-700` fill with `on-primary` text and a check, or a 2dp `green-700` ring (mood faces), plus `label-strong` text | Selection is announced ("selected"). |
| Disabled | `disabled-bg` fill, `ink-muted` text, no ripple | Prefer explaining why something is not available over disabling it. |
| Loading | Label swaps to a spinner plus short text ("Saving…"). Size stays the same. | Only after 400ms, so quick saves do not flicker. |
| Error | 2dp `danger` border, error icon and a message under the field saying how to fix it | Focus moves to the first error. Never only a red border. |
| Success | `green-soft` note with a check icon and a word ("Saved at 9:41") | Announced politely to screen readers. |
| Offline or pending | `surface-sunken` note with a cloud-off icon: "Saved on this device, syncs later" | Pending payments show "Pending" in words until confirmed. |
| Locked | `disabled-bg` row with a lock icon and the reason ("Unlocks when your guardian agrees") | Used for under-18 limited access and free-plan limits. |

### Motion

| Token | Duration | Use |
|---|---|---|
| `motion-fast` | 150ms | Pressed, toggles, selection |
| `motion-base` | 250ms | Sheets, screen fades, expanding rows |
| `motion-slow` | 400ms | Success moments ("Okay. Saved.") |

- Easing: standard ease-out for things arriving, ease-in for things leaving.
- Animate opacity and position only, which stay smooth on low-end phones. Do not animate size or layout.
- When the phone's "Remove animations" setting is on, replace movement with instant changes. The breathing animation becomes a text countdown and a progress bar, as the Figma notes say.
- Haptics: a light tick when a mood is chosen and on each breath change if the person turns haptic pulses on. No haptics on errors.

### Why

A pressed state that darkens rather than fades keeps text readable. Clear focus rings make the app usable with a keyboard or switch access, which some people with motor impairments rely on. Short, simple motion feels responsive without making anyone wait, and it costs little battery.

## 9. Accessibility requirements

The bar is WCAG 2.1 AA everywhere, plus the PRD v1.2 rules (16sp minimum text, high contrast mode, screen reader support), tested on Android with TalkBack.

### Must

**Text and colour**

- No text smaller than 16sp. Respect the system font size; layouts must work at 200%.
- Text contrast at least 4.5:1 (3:1 for 24sp and above). Icons, control edges and focus rings at least 3:1. All pairs are listed in the Colour section.
- Never use colour alone. Mood has a face and a word; streak days have a check or an empty circle; selection has a check or a ring; errors have an icon and a message.

**High contrast mode**

- An in-app switch under Profile. Turn it on automatically when Android reports that "High contrast text" is on.
- Text at least 7:1, control edges at least 3:1, card edges visible (`border` becomes #5F6B72), sunken panels become white with a border so shape, not shade, separates areas.

**Touch**

- Targets at least 48 by 48dp, with at least 8dp between targets.
- No gesture-only actions. Every swipe has a button.

**Screen readers**

- Every control has a name, a role and a state ("Okay, button, selected").
- Focus order follows the visual order. On Today: greeting, mood faces left to right, Get help, suggestions, tab bar (Figma note).
- After saving a mood, focus moves to the "Okay. Saved." heading.
- Charts have a text summary ("Mood over 30 days: average Okay, up 12% on the previous 30 days").
- Decorative images and illustrations are hidden from screen readers.
- Status changes ("Saved", "Offline") are announced politely, without moving focus.

**Motion and time**

- Respect "Remove animations". Nothing flashes more than 3 times a second.
- No time limits on reading or answering. The breathing player can be paused at any time. The sign-in code resend wait shows its countdown in text.

**Forms**

- Visible labels above fields. Errors say what went wrong and how to fix it.
- The keyboard never covers the primary action.

**Crisis and safety**

- Get help is on every main screen, has the same label and place everywhere, and works offline.
- Need help now must be reachable in two taps from anywhere, with TalkBack, at 200% text and in high contrast.

**Language**

- Plain English, about a reading age of 12. Short sentences. No clinical terms in the interface.
- Set the language on text so screen readers pronounce it correctly once Yoruba and Pidgin arrive.

### Test before each release

1. TalkBack pass on Today, check-in, journal, breathing and Need help now.
2. 320dp screen at 100% and 200% text, plus 360dp at 130%.
3. High contrast mode on every Phase 1 screen.
4. "Remove animations" on, then the breathing player.
5. Airplane mode, then Get help and an exercise.
6. Android Accessibility Scanner on each new screen, with no errors.

### Why

Accessibility here is also about the moment of use: people may open the app tired, upset or in bright sun on a cheap screen. Large text, high contrast and a predictable layout help everyone in those moments, not only people with a disability. And the crisis path has to work for every user, every time.

## 10. Changes and open items

### Summary of changes to existing values

Colour, type and spacing tables each list their own changes. In short:

- Placeholders and subtle text move from #919191 and #747474 to `ink-muted` #5F6B72. #919191 failed text contrast (3.15:1).
- Input and control borders move from #919191 to `border-strong` #7D878D (3.67:1 on white).
- Disabled and pressed states stop using opacity and get real colours.
- Duplicate greys and greens merge (#F8F8F8 into #F8FAFB, #ECECEC into #EEF1F2, #147354 into #127455).
- The purple `brandPrimary` scale is retired.
- Every type style is at least 16sp; line heights for 24 and 20 rise to 32 and 28; display and numeral styles are added; weight 700 is dropped.
- Spacing drops 28, 60 and 72; touch targets rise from 44 to 48dp.
- A high contrast theme is added.

None of this is in the app code yet. Applying it means updating `src/theme` and the components that use opacity for states, in a separate change.

### Figma updates needed

1. Replace 12 and 14px text with the 16sp styles, and replace overlines with sentence-case captions.
2. Update the accessibility notes: "Text at least 12px, body at least 14px" becomes "Text at least 16sp"; tap targets become 48dp.
3. Add the tab bar's "active label only" variant and a 320dp, 130% text frame.
4. Add high contrast versions of Today, check-in, Need help now and the tab bar.
5. Rename the "white" colour collection to "cream", and remove the purple collection once Flow 9 is redrawn.

### Decided

- **Tab bar at 320dp:** keep five tabs and 16sp labels; show only the active label when labels don't fit (Roseline, 6 Dec 2026).

### Open decisions

- **₦ and Nigerian-language letters:** patch DM Sans with ₦ for Phase 1 (recommended), and choose a wider-coverage family before Yoruba localisation.
- **Dark theme:** not in the PRD, so not in Phase 1. Tokens are named by role (`surface`, `ink`), so a dark theme can be added later without renaming anything.
