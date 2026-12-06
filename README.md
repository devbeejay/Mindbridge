# MindBridge

Mental wellness app for Nigeria, Android first. Built with Expo (React Native, TypeScript, Expo Router).

Product spec: [docs/MindBridge_PRD_v1_2.docx](docs/MindBridge_PRD_v1_2.docx) (current). Phase 1 scope is in section 2.5:
Figma Flows 1 to 8 plus crisis support. AI chat, therapist connect and the burnout flow are not in Phase 1.

Design: Figma file `miBxWiVZEEcjTanMfYstzd`, page `107:47121`.

## Run it

```bash
npm install
npx expo start          # then press a for Android, or w for web
npm run typecheck
npm run lint
```

## Layout

```
src/
  app/                    Expo Router routes
    _layout.tsx           Root stack, loads DM Sans
    (tabs)/               Today, Insights, Breathe, Journal, Profile
    onboarding/           Flow 1 entry (not gated yet)
    need-help.tsx         Crisis support, must work offline
  theme/                  Design tokens from Figma: colours, type, spacing, radii
  components/
    ui/                   Text, Button, GetHelpButton
    navigation/           BottomNav (custom tab bar)
    icons/                Icons exported from Figma
docs/                     PRD v1.2, PRD v1.1, PRD vs Figma gap check
.claude/skills/           Design skills for Claude Code (see skills-lock.json)
```

## Design rules worth knowing

- Use tokens from `@/theme`, not raw hex values.
- Text is never smaller than 16sp (PRD v1.2, accessibility). Figma still uses 12 and 14 in places;
  the type scale in `src/theme/typography.ts` clamps those to 16 until the designs are updated.
- Tap targets are at least 44 by 44.
- "Get help" is on every main screen and must work offline.
